/**
 * Nombre: PayrollPage.jsx
 * Ruta relativa: frontend/src/pages/PayrollPage.jsx
 * Descripción: Módulo principal de liquidaciones con cálculo alineado de recaudación base por fila en la tabla histórica.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { payrollApi } from '../api/payrollApi';
import { getUsers } from '../api/userApi';
import { getWorkedHoursDetail } from '../api/teacherApi';
import { PayrollPreviewModal } from '../blocks/PayrollPreviewModal';
import PayrollDetailModal from '../blocks/PayrollDetailModal';
import WorkHoursSummaryModal from '../blocks/WorkHoursSummaryModal';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { TwoCol, OneLine, FormSection } from '../ui/FormLayout';
import { formatCurrency } from '../utils/formatters';
import '../styles/PayrollPage.css';

const ITEMS_PER_PAGE = 8;

export function PayrollPage() {
  const [activeTab, setActiveTab] = useState('simulator');
  const [teachers, setTeachers] = useState([]);
  const [teacherId, setTeacherId] = useState('');
  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [year, setYear] = useState(String(new Date().getFullYear()));

  const [preview, setPreview] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [payrollsList, setPayrollsList] = useState([]);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Modal de Pago
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [payrollToPay, setPayrollToPay] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('TRANSFER');

  // Auditoría por Turnos y Paginación
  const [auditTeacherId, setAuditTeacherId] = useState('');
  const [auditMonth, setAuditMonth] = useState(String(new Date().getMonth() + 1));
  const [auditYear, setAuditYear] = useState(String(new Date().getFullYear()));
  const [auditData, setAuditData] = useState(null);
  const [workloadFilter, setWorkloadFilter] = useState('');
  const [workloadPage, setWorkloadPage] = useState(1);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);

  // Histórico y Paginación
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState(String(new Date().getFullYear()));
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => { loadTeachers(); fetchPayrolls(); }, []);
  useEffect(() => { fetchPayrolls(); }, [filterMonth, filterYear, filterStatus]);
  useEffect(() => { 
    if (activeTab === 'workload' && auditTeacherId) {
      loadTeacherWorkload(); 
      setWorkloadPage(1);
    }
  }, [activeTab, auditTeacherId, auditMonth, auditYear]);

  const loadTeachers = async () => {
    try {
      const res = await getUsers({ limit: 200 });
      const userList = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      const teacherOnly = userList.filter((u) => u.roles && u.roles.includes('PROFESOR'));
      const activeList = teacherOnly.length > 0 ? teacherOnly : userList;
      setTeachers(activeList);
      if (activeList.length > 0) { 
        setTeacherId(String(activeList[0].id)); 
        setAuditTeacherId(String(activeList[0].id)); 
      }
    } catch (err) { console.error(err); }
  };

  const fetchPayrolls = async () => {
    try { 
      const params = {}; 
      if (filterMonth) params.month = filterMonth; 
      if (filterYear) params.year = filterYear; 
      if (filterStatus) params.status = filterStatus; 
      const res = await payrollApi.getPayrolls(params); 
      setPayrollsList(res.data || []); 
    } catch {}
  };

  const loadTeacherWorkload = async () => { 
    if (!auditTeacherId) return; 
    try { 
      const data = await getWorkedHoursDetail(auditMonth, auditYear, auditTeacherId); 
      setAuditData(data); 
    } catch {} 
  };

  const handlePreview = async (e) => { 
    e.preventDefault(); 
    if (!teacherId) return alert('Seleccioná docente'); 
    setLoading(true); 
    try { 
      const res = await payrollApi.previewPayroll({ 
        teacherId, 
        month, 
        year, 
      }); 
      setPreview(res.data); 
      setIsPreviewModalOpen(true); 
    } catch (err) { 
      alert(err.message || 'Error al generar vista previa'); 
    } finally { 
      setLoading(false); 
    } 
  };

  const handleConfirm = async (targetStatus = 'APPROVED') => { 
    setLoading(true); 
    try { 
      await payrollApi.createPayroll({ 
        teacherId, 
        month, 
        year, 
        targetStatus,
      }); 
      setIsPreviewModalOpen(false); 
      setPreview(null); 
      await fetchPayrolls(); 
      setActiveTab('history'); 
    } catch (err) { 
      alert(err.message || 'Error al procesar la liquidación'); 
    } finally { 
      setLoading(false); 
    } 
  };

  const handleApproveDraft = async (payroll) => {
    if (window.confirm(`¿Aprobar liquidación #${payroll.id} de ${payroll.teacher?.lastName}, ${payroll.teacher?.firstName}?`)) {
      setLoading(true);
      try {
        await payrollApi.updatePayrollStatus(payroll.id, 'APPROVED');
        if (isDetailModalOpen) setIsDetailModalOpen(false);
        await fetchPayrolls();
      } catch (err) {
        alert(err.message || 'Error al aprobar la liquidación');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleOpenPaymentModal = (payroll) => {
    setPayrollToPay(payroll);
    setPaymentMethod('TRANSFER');
    setIsPaymentModalOpen(true);
  };

  const handleConfirmPayment = async () => {
    if (!payrollToPay) return;
    setLoading(true);
    try {
      await payrollApi.updatePayrollStatus(payrollToPay.id, 'PAID', { paymentMethod });
      setIsPaymentModalOpen(false);
      setPayrollToPay(null);
      await fetchPayrolls();
    } catch (err) {
      alert(err.message || 'Error al procesar el pago');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = async (id) => { 
    try { 
      const res = await payrollApi.getPayrollById(id); 
      setSelectedPayroll(res.data); 
      setIsDetailModalOpen(true); 
    } catch { 
      alert('Error al obtener el detalle'); 
    } 
  };

  const handleDelete = async (row) => { 
    if (window.confirm(`¿Eliminar liquidación ${row.teacher?.lastName} ${String(row.periodMonth).padStart(2,'0')}/${row.periodYear}?`)) { 
      try { 
        await payrollApi.deletePayroll(row.id); 
        fetchPayrolls(); 
      } catch { 
        alert('Error al eliminar'); 
      } 
    } 
  };

  const filteredPayrolls = useMemo(() => payrollsList.filter((p) => { 
    const name = `${p.teacher?.lastName || ''} ${p.teacher?.firstName || ''} ${p.teacher?.dni || ''}`.toLowerCase(); 
    return !searchTerm || name.includes(searchTerm.toLowerCase()); 
  }), [payrollsList, searchTerm]);

  const paginatedPayrolls = useMemo(() => { 
    const start = (currentPage - 1) * ITEMS_PER_PAGE; 
    return filteredPayrolls.slice(start, start + ITEMS_PER_PAGE); 
  }, [filteredPayrolls, currentPage]);

  const totalPages = Math.ceil(filteredPayrolls.length / ITEMS_PER_PAGE) || 1;
  const totalPeriodLiquidated = filteredPayrolls.reduce((acc, p) => acc + Number(p.netAmount || 0), 0);
  const getStatusBadge = (status) => status === 'PAID' ? <Badge variant="success" showDot>PAGADA</Badge> : status === 'APPROVED' ? <Badge variant="info" showDot>APROBADA</Badge> : <Badge variant="warning" showDot>BORRADOR</Badge>;

  const filteredWorkload = useMemo(() => {
    const list = auditData?.detail || [];
    if (!workloadFilter.trim()) return list;
    const term = workloadFilter.toLowerCase();
    return list.filter((r) => `${r.courseName || ''} ${r.commissionName || ''} ${r.roomName || ''} ${r.role || ''}`.toLowerCase().includes(term));
  }, [auditData, workloadFilter]);

  const paginatedWorkload = useMemo(() => {
    const start = (workloadPage - 1) * ITEMS_PER_PAGE;
    return filteredWorkload.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredWorkload, workloadPage]);

  const totalWorkloadPages = Math.ceil(filteredWorkload.length / ITEMS_PER_PAGE) || 1;

  const tableColumns = [
    { key: 'id', label: 'ID', render: (r) => <span className="text-mono-subtle-slate">#{r.id}</span> },
    { key: 'teacher', label: 'Docente', render: (r) => <strong>{r.teacher?.lastName}, {r.teacher?.firstName}</strong> },
    { key: 'period', label: 'Período', render: (r) => `${String(r.periodMonth).padStart(2,'0')}/${r.periodYear}` },
    { 
      key: 'baseCollectedAmount', 
      label: 'Recaudación Base', 
      align: 'right',
      render: (r) => {
        const rowCollected = Number(r.baseCollectedAmount || 0) || r.details?.reduce((sum, d) => sum + Number(d.collectedAmount || 0), 0) || 0;
        return <span className="text-mono-subtle-slate" style={{ fontWeight: 700 }}>{formatCurrency(rowCollected)}</span>;
      }
    },
    { 
      key: 'turns', 
      label: 'Turnos Dictados', 
      render: (r) => {
        const totalTurns = r.details?.reduce((acc, d) => acc + Number(d.workedTurns || 0), 0) || 0;
        return <Badge variant="info">{totalTurns} turnos</Badge>;
      } 
    },
    { key: 'netAmount', label: 'Monto Neto', render: (r) => <span className="text-mono-bold-green">{formatCurrency(Number(r.netAmount || 0))}</span> },
    { key: 'status', label: 'Estado', render: (r) => getStatusBadge(r.status) },
    { 
      key: 'actions', 
      label: 'Acciones', 
      align: 'right', 
      render: (r) => (
        <div className="payroll-actions-cell">
          <Button size="sm" variant="outline" onClick={() => handleOpenDetail(r.id)} title="Ver Detalle">👁</Button>
          {r.status === 'DRAFT' && (
            <Button size="sm" variant="primary" onClick={() => handleApproveDraft(r)} title="Aprobar Liquidación">✔</Button>
          )}
          {r.status === 'APPROVED' && (
            <Button size="sm" variant="accent" onClick={() => handleOpenPaymentModal(r)} title="Registrar Pago">💵</Button>
          )}
          <Button size="sm" variant="danger" onClick={() => handleDelete(r)} title="Eliminar">🗑</Button>
        </div>
      ) 
    },
  ];

  const workloadColumns = [
    { key: 'date', label: 'Fecha / Día', render: (r) => <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{r.date}</span> },
    { key: 'role', label: 'Rol / Función', render: (r) => <Badge variant={r.role === 'TITULAR' ? 'info' : 'warning'}>{r.role}</Badge> },
    { key: 'courseName', label: 'Comisión / Curso', render: (r) => <strong>{r.courseName} ({r.commissionName})</strong> },
    { key: 'turns', label: 'Turnos', render: (r) => <span className="text-mono-bold-blue">{r.turnsCount || 1} turno(s)</span> },
    { key: 'hours', label: 'Eq. Horas', render: (r) => <span className="text-mono-subtle-slate">{r.hours || (r.turnsCount ? r.turnsCount * 2 : 2)} hs</span> },
    { 
      key: 'estimatedAmount', 
      label: 'Monto Estimado', 
      align: 'right', 
      render: (r) => <span className="text-mono-bold-green">{formatCurrency(Number(r.estimatedAmount || 0))}</span>
    },
  ];

  return (
    <div className="payroll-page-container">
      <div>
        <h2 className="payroll-title">Liquidación por Turno y Carga Horaria</h2>
        <p className="payroll-subtitle">Cálculo de haberes basado en turnos dictados y cobranza efectiva</p>
      </div>

      <OneLine gap={8}>
        {[
          { k: 'simulator', l: '⚙ Simulador' },
          { k: 'history', l: `📋 Histórico (${filteredPayrolls.length})` },
          { k: 'workload', l: '⏱ Carga de Turnos' },
        ].map(t => (
          <button 
            key={t.k} 
            onClick={() => setActiveTab(t.k)} 
            className={`payroll-tab-chip ${activeTab === t.k ? 'active' : ''}`}
          >
            {t.l}
          </button>
        ))}
      </OneLine>

      {activeTab === 'simulator' && (
        <FormSection title="Configuración de Liquidación" icon="⚙">
          <form onSubmit={handlePreview} className="payroll-form-space">
            <TwoCol>
              <div>
                <label className="payroll-field-label">Docente</label>
                <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)} className="payroll-select-full" required>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.lastName}, {t.firstName}</option>)}
                </select>
              </div>
              <div className="payroll-flex-gap-8">
                <div className="payroll-flex-1">
                  <label className="payroll-field-label">Mes</label>
                  <select value={month} onChange={(e) => setMonth(e.target.value)} className="payroll-select-full">
                    {[...Array(12)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {String(i + 1).padStart(2, '0')} - {new Date(2026, i, 1).toLocaleString('es-ES', { month: 'long' }).toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="payroll-flex-1">
                  <label className="payroll-field-label">Año</label>
                  <input type="number" value={year} onChange={(e) => setYear(e.target.value)} className="payroll-input-mono" required />
                </div>
              </div>
            </TwoCol>

            <div className="payroll-form-actions">
              <Button type="submit" variant="primary" isLoading={loading}>🔍 Previsualizar Liquidación</Button>
            </div>
          </form>
        </FormSection>
      )}

      {activeTab === 'history' && (
        <div className="payroll-form-space">
          <TwoCol>
            <div className="payroll-card-stat">
              <span className="payroll-stat-label">💰 Total Liquidado</span>
              <div className="payroll-stat-value-success">{formatCurrency(totalPeriodLiquidated)}</div>
            </div>
            <div className="payroll-card-stat">
              <span className="payroll-stat-label">📄 Cantidad Recibos</span>
              <div className="payroll-stat-value">{filteredPayrolls.length}</div>
            </div>
          </TwoCol>

          <FormSection title="Filtros histórico" icon="🔍">
            <OneLine>
              <input type="text" placeholder="🔍 Docente o DNI..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} className="payroll-filter-search" />
              <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }} className="payroll-filter-status">
                <option value="">Todos Estados</option>
                <option value="DRAFT">Borradores</option>
                <option value="APPROVED">Aprobadas</option>
                <option value="PAID">Pagadas</option>
              </select>
              <select value={filterMonth} onChange={(e) => { setFilterMonth(e.target.value); setCurrentPage(1); }} className="payroll-filter-month">
                <option value="">Todos Meses</option>
                {[...Array(12)].map((_, i) => <option key={i + 1} value={i + 1}>{String(i + 1).padStart(2, '0')}</option>)}
              </select>
              <input type="number" value={filterYear} onChange={(e) => { setFilterYear(e.target.value); setCurrentPage(1); }} className="payroll-filter-year" />
            </OneLine>
            <div style={{ marginTop: '12px' }}>
              <Table columns={tableColumns} data={paginatedPayrolls} emptyMessage="No hay liquidaciones." />
            </div>
            <div className="payroll-pagination-bar">
              <span>Página {currentPage}/{totalPages}</span>
              <div className="payroll-flex-gap-8">
                <Button size="sm" variant="outline" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Anterior</Button>
                <Button size="sm" variant="outline" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Siguiente</Button>
              </div>
            </div>
          </FormSection>
        </div>
      )}

      {activeTab === 'workload' && (
        <div className="payroll-form-space">
          <FormSection title="Auditoría Carga por Turnos" icon="⏱">
            <TwoCol>
              <div>
                <label className="payroll-field-label">Docente a Auditar</label>
                <select value={auditTeacherId} onChange={(e) => setAuditTeacherId(e.target.value)} className="payroll-select-full">
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.lastName}, {t.firstName}</option>)}
                </select>
              </div>
              <div className="payroll-flex-gap-8">
                <div className="payroll-flex-1">
                  <label className="payroll-field-label">Mes</label>
                  <select value={auditMonth} onChange={(e) => setAuditMonth(e.target.value)} className="payroll-select-full">
                    {[...Array(12)].map((_, i) => <option key={i + 1} value={i + 1}>{String(i + 1).padStart(2, '0')}</option>)}
                  </select>
                </div>
                <div className="payroll-flex-1">
                  <label className="payroll-field-label">Año</label>
                  <input type="number" value={auditYear} onChange={(e) => setAuditYear(e.target.value)} className="payroll-input-mono" />
                </div>
              </div>
            </TwoCol>
            {auditData && (
              <div className="payroll-audit-box">
                <span className="payroll-audit-text">
                  Turnos Netos: <strong>{auditData.netTurns ?? auditData.workedTurns ?? (auditData.detail?.reduce((acc, r) => acc + (r.turnsCount || 1), 0) || 0)} turnos</strong> (Eq. <strong>{auditData.netHours || 0} hs</strong>) | Estimación: <strong>{formatCurrency(auditData.estimatedTotalAmount || auditData.estimatedSalary || 0)}</strong>
                </span>
                <Button variant="outline" size="sm" onClick={() => setIsSummaryModalOpen(true)}>📊 Ver Resumen</Button>
              </div>
            )}
          </FormSection>

          <FormSection title={`Detalle Diario por Turno ${String(auditMonth).padStart(2, '0')}/${auditYear}`} icon="📅">
            <OneLine>
              <input 
                type="text" 
                placeholder="🔍 Filtrar por curso, comisión, aula o rol..." 
                value={workloadFilter} 
                onChange={(e) => {
                  setWorkloadFilter(e.target.value);
                  setWorkloadPage(1);
                }} 
                className="payroll-filter-search"
              />
              <span className="text-mono-subtle-slate" style={{ fontSize: '11px', flex: '0 0 auto' }}>
                {filteredWorkload.length} registros
              </span>
            </OneLine>
            <div style={{ marginTop: '12px' }}>
              <Table 
                columns={workloadColumns} 
                data={paginatedWorkload} 
                emptyMessage="Sin registros para el período seleccionado." 
              />
            </div>
            <div className="payroll-pagination-bar">
              <span>Página {workloadPage}/{totalWorkloadPages}</span>
              <div className="payroll-flex-gap-8">
                <Button size="sm" variant="outline" disabled={workloadPage === 1} onClick={() => setWorkloadPage((p) => p - 1)}>Anterior</Button>
                <Button size="sm" variant="outline" disabled={workloadPage === totalWorkloadPages} onClick={() => setWorkloadPage((p) => p + 1)}>Siguiente</Button>
              </div>
            </div>
          </FormSection>
        </div>
      )}

      {/* Modal para Registrar Pago de Liquidación */}
      {payrollToPay && (
        <Modal 
          isOpen={isPaymentModalOpen} 
          onClose={() => setIsPaymentModalOpen(false)} 
          title={`Abonar Liquidación #${payrollToPay.id}`} 
          size="md"
        >
          <div className="payroll-form-space" style={{ fontSize: '12px' }}>
            <div className="payroll-payment-card">
              <div>Docente: <strong>{payrollToPay.teacher?.lastName}, {payrollToPay.teacher?.firstName}</strong></div>
              <div>Período: <strong className="text-mono-subtle-slate" style={{ color: 'inherit' }}>{String(payrollToPay.periodMonth).padStart(2, '0')}/{payrollToPay.periodYear}</strong></div>
              <div className="payroll-payment-monto">
                Monto a Pagar: <strong className="text-mono-bold-green">{formatCurrency(payrollToPay.netAmount)}</strong>
              </div>
            </div>

            <div>
              <label className="payroll-field-label">
                Medio de Pago
              </label>
              <select 
                value={paymentMethod} 
                onChange={(e) => setPaymentMethod(e.target.value)} 
                className="payroll-select-full"
                style={{ padding: '10px', fontWeight: 700 }}
              >
                <option value="TRANSFER">🏦 Transferencia Bancaria</option>
                <option value="CASH">💵 Efectivo (Caja Chica)</option>
              </select>
            </div>

            <div className="payroll-payment-modal-actions">
              <Button variant="outline" onClick={() => setIsPaymentModalOpen(false)} disabled={loading}>Cancelar</Button>
              <Button variant="primary" onClick={handleConfirmPayment} isLoading={loading}>Confirmar Pago</Button>
            </div>
          </div>
        </Modal>
      )}

      <PayrollPreviewModal isOpen={isPreviewModalOpen} onClose={() => setIsPreviewModalOpen(false)} previewData={preview} onConfirm={handleConfirm} isLoading={loading} />
      <PayrollDetailModal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} payroll={selectedPayroll} onApprove={handleApproveDraft} isLoading={loading} />
      <WorkHoursSummaryModal isOpen={isSummaryModalOpen} onClose={() => setIsSummaryModalOpen(false)} workedHours={auditData} />
    </div>
  );
}

export default PayrollPage;
