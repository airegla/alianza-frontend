/**
 * Nombre: PayrollPage.jsx
 * Ruta relativa: frontend/src/pages/PayrollPage.jsx
 * Descripción: Módulo de liquidaciones con botón de aprobación para borradores (DRAFT -> APPROVED) en tabla e integraciones con modal.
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

const ITEMS_PER_PAGE = 8;

export function PayrollPage() {
  const [activeTab, setActiveTab] = useState('simulator');
  const [teachers, setTeachers] = useState([]);
  const [teacherId, setTeacherId] = useState('');
  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [type, setType] = useState('REGULAR');

  // Estados para Receso con Rango de Fechas
  const [recessStartDate, setRecessStartDate] = useState('');
  const [recessEndDate, setRecessEndDate] = useState('');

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

  // Carga Horaria y Paginación
  const [auditTeacherId, setAuditTeacherId] = useState('');
  const [auditMonth, setAuditMonth] = useState(String(new Date().getMonth() + 1));
  const [auditYear, setAuditYear] = useState(String(new Date().getFullYear()));
  const [auditHours, setAuditHours] = useState(null);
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
      setAuditHours(data); 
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
        type,
        recessStartDate: type === 'RECESS' ? recessStartDate : undefined,
        recessEndDate: type === 'RECESS' ? recessEndDate : undefined,
      }); 
      setPreview(res.data); 
      setIsPreviewModalOpen(true); 
    } catch (err) { 
      alert(err.message || 'Error al generar vista previa'); 
    } finally { 
      setLoading(false); 
    } 
  };

  // Permite guardar como Borrador (DRAFT) o Aprobar (APPROVED)
  const handleConfirm = async (targetStatus = 'APPROVED') => { 
    setLoading(true); 
    try { 
      await payrollApi.createPayroll({ 
        teacherId, 
        month, 
        year, 
        type,
        targetStatus,
        recessStartDate: type === 'RECESS' ? recessStartDate : undefined,
        recessEndDate: type === 'RECESS' ? recessEndDate : undefined,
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

  // Cambia el estado de un borrador a APROBADA
  const handleApproveDraft = async (payroll) => {
    if (window.confirm(`¿Aprobar liquidación #${payroll.id} de ${payroll.teacher?.lastName}, ${payroll.teacher?.firstName}? Pasará a ser visible para el docente.`)) {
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

  // Paginación y Filtrado - Histórico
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

  // Paginación y Filtrado - Carga Horaria
  const filteredWorkload = useMemo(() => {
    const list = auditHours?.detail || [];
    if (!workloadFilter.trim()) return list;
    const term = workloadFilter.toLowerCase();
    return list.filter((r) => `${r.courseName || ''} ${r.commissionName || ''} ${r.roomName || ''} ${r.role || ''}`.toLowerCase().includes(term));
  }, [auditHours, workloadFilter]);

  const paginatedWorkload = useMemo(() => {
    const start = (workloadPage - 1) * ITEMS_PER_PAGE;
    return filteredWorkload.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredWorkload, workloadPage]);

  const totalWorkloadPages = Math.ceil(filteredWorkload.length / ITEMS_PER_PAGE) || 1;

  // Columnas para Tablas
  const tableColumns = [
    { key: 'id', label: 'ID', render: (r) => <span className="font-mono text-xs text-slate-500">#{r.id}</span> },
    { key: 'teacher', label: 'Docente', render: (r) => <strong className="text-slate-800">{r.teacher?.lastName}, {r.teacher?.firstName}</strong> },
    { key: 'period', label: 'Período', render: (r) => `${String(r.periodMonth).padStart(2,'0')}/${r.periodYear}` },
    { key: 'type', label: 'Modalidad', render: (r) => <span className="text-xs">{r.type === 'REGULAR' ? 'Ordinaria' : 'Receso'}</span> },
    { key: 'netAmount', label: 'Monto Neto', render: (r) => <span className="font-mono font-bold text-emerald-700">{formatCurrency(r.netAmount)}</span> },
    { key: 'status', label: 'Estado', render: (r) => getStatusBadge(r.status) },
    { 
      key: 'actions', 
      label: 'Acciones', 
      align: 'right', 
      render: (r) => (
        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
          <Button size="sm" variant="outline" onClick={() => handleOpenDetail(r.id)} title="Ver Detalle">👁</Button>
          
          {/* Botón para promover Borrador a APROBADA */}
          {r.status === 'DRAFT' && (
            <Button size="sm" variant="primary" onClick={() => handleApproveDraft(r)} title="Aprobar Liquidación">✔</Button>
          )}

          {/* Botón para Registrar Pago de Liquidación Aprobada */}
          {r.status === 'APPROVED' && (
            <Button size="sm" variant="accent" onClick={() => handleOpenPaymentModal(r)} title="Registrar Pago">💵</Button>
          )}

          <Button size="sm" variant="danger" onClick={() => handleDelete(r)} title="Eliminar">🗑</Button>
        </div>
      ) 
    },
  ];

  const workloadColumns = [
    { key: 'date', label: 'Fecha', render: (r) => <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{r.date}</span> },
    { key: 'role', label: 'Rol / Función', render: (r) => <Badge variant={r.role === 'TITULAR' ? 'info' : 'warning'}>{r.role}</Badge> },
    { key: 'courseName', label: 'Curso / Comisión', render: (r) => <strong>{r.courseName} ({r.commissionName})</strong> },
    { key: 'hours', label: 'Horas', render: (r) => <span style={{ fontFamily: 'monospace' }}>{r.hours} hs</span> },
    { 
      key: 'estimatedAmount', 
      label: 'Monto Estimado', 
      align: 'right', 
      render: (r) => <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#059669' }}>{formatCurrency(r.estimatedAmount)}</span> 
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Liquidación y Carga Horaria Docente</h2>
        <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Gestión de haberes, seguimiento de horas e impresión de recibos</p>
      </div>

      <OneLine gap={8}>
        {[
          { k: 'simulator', l: '⚙ Simulador' },
          { k: 'history', l: `📋 Histórico (${filteredPayrolls.length})` },
          { k: 'workload', l: '⏱ Carga Horaria' },
        ].map(t => (
          <button 
            key={t.k} 
            onClick={() => setActiveTab(t.k)} 
            style={{ 
              flex: '0 0 auto', 
              padding: '8px 14px', 
              borderRadius: '999px', 
              border: '1px solid #cbd5e1', 
              background: activeTab === t.k ? '#0f172a' : '#fff', 
              color: activeTab === t.k ? '#38bdf8' : '#334155', 
              fontWeight: 700, 
              fontSize: '12px' 
            }}
          >
            {t.l}
          </button>
        ))}
      </OneLine>

      {activeTab === 'simulator' && (
        <FormSection title="Configuración de Liquidación" icon="⚙">
          <form onSubmit={handlePreview} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <TwoCol>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Docente</label>
                <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} required>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.lastName}, {t.firstName}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Modalidad</label>
                <select value={type} onChange={(e) => setType(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <option value="REGULAR">Ordinaria (Cobranza)</option>
                  <option value="RECESS">Receso</option>
                </select>
              </div>
            </TwoCol>

            <TwoCol>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Mes</label>
                <select value={month} onChange={(e) => setMonth(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  {[...Array(12)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {String(i + 1).padStart(2, '0')} - {new Date(2026, i, 1).toLocaleString('es-ES', { month: 'long' }).toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Año</label>
                <input type="number" value={year} onChange={(e) => setYear(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'monospace', fontWeight: 700 }} required />
              </div>
            </TwoCol>

            {/* Configuración de Fechas de Receso con Leyenda Informativa */}
            {type === 'RECESS' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px', background: '#f0f9ff', border: '1px solid #7dd3fc', borderRadius: '8px' }}>
                <TwoCol>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#0369a1' }}>Fecha Inicio Receso (Opcional)</label>
                    <input type="date" value={recessStartDate} onChange={(e) => setRecessStartDate(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#0369a1' }}>Fecha Fin Receso (Opcional)</label>
                    <input type="date" value={recessEndDate} onChange={(e) => setRecessEndDate(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  </div>
                </TwoCol>
                <p style={{ margin: 0, fontSize: '11px', color: '#0284c7', lineHeight: 1.4, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>ℹ️</span>
                  <span>
                    <strong>Aviso de Cálculo:</strong> Si no se especifican fechas de inicio y fin, se asumirá el receso completo durante todo el mes seleccionado (ej. Receso de Verano). Para un receso parcial (ej. Invierno), ingresá el rango para que los días fuera del receso se liquiden normalmente por cobranza.
                  </span>
                </p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
              <Button type="submit" variant="primary" isLoading={loading}>🔍 Previsualizar Liquidación</Button>
            </div>
          </form>
        </FormSection>
      )}

      {activeTab === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <TwoCol>
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', background: '#fff' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>💰 Total Liquidado</span>
              <div style={{ fontSize: '20px', fontWeight: 900, fontFamily: 'monospace', color: '#059669' }}>{formatCurrency(totalPeriodLiquidated)}</div>
            </div>
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', background: '#fff' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>📄 Cantidad Recibos</span>
              <div style={{ fontSize: '20px', fontWeight: 900 }}>{filteredPayrolls.length}</div>
            </div>
          </TwoCol>

          <FormSection title="Filtros histórico" icon="🔍">
            <OneLine>
              <input type="text" placeholder="🔍 Docente o DNI..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} style={{ flex: '1 1 200px', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }} style={{ flex: '0 0 160px', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                <option value="">Todos Estados</option>
                <option value="DRAFT">Borradores</option>
                <option value="APPROVED">Aprobadas</option>
                <option value="PAID">Pagadas</option>
              </select>
              <select value={filterMonth} onChange={(e) => { setFilterMonth(e.target.value); setCurrentPage(1); }} style={{ flex: '0 0 130px', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                <option value="">Todos Meses</option>
                {[...Array(12)].map((_, i) => <option key={i + 1} value={i + 1}>{String(i + 1).padStart(2, '0')}</option>)}
              </select>
              <input type="number" value={filterYear} onChange={(e) => { setFilterYear(e.target.value); setCurrentPage(1); }} style={{ flex: '0 0 100px', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'monospace' }} />
            </OneLine>
            <div style={{ marginTop: '12px' }}>
              <Table columns={tableColumns} data={paginatedPayrolls} emptyMessage="No hay liquidaciones." />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px' }}>
              <span>Página {currentPage}/{totalPages}</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <Button size="sm" variant="outline" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Anterior</Button>
                <Button size="sm" variant="outline" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Siguiente</Button>
              </div>
            </div>
          </FormSection>
        </div>
      )}

      {activeTab === 'workload' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <FormSection title="Auditoría Carga Horaria" icon="⏱">
            <TwoCol>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Docente a Auditar</label>
                <select value={auditTeacherId} onChange={(e) => setAuditTeacherId(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.lastName}, {t.firstName}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Mes</label>
                  <select value={auditMonth} onChange={(e) => setAuditMonth(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    {[...Array(12)].map((_, i) => <option key={i + 1} value={i + 1}>{String(i + 1).padStart(2, '0')}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Año</label>
                  <input type="number" value={auditYear} onChange={(e) => setAuditYear(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'monospace' }} />
                </div>
              </div>
            </TwoCol>
            {auditHours && (
              <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '11px' }}>Horas Neto: <strong>{auditHours.netHours} hs</strong> | Estimación: <strong>{formatCurrency(auditHours.estimatedTotalAmount)}</strong></span>
                <Button variant="outline" size="sm" onClick={() => setIsSummaryModalOpen(true)}>📊 Ver Resumen</Button>
              </div>
            )}
          </FormSection>

          <FormSection title={`Detalle Diario ${String(auditMonth).padStart(2, '0')}/${auditYear}`} icon="📅">
            <OneLine>
              <input 
                type="text" 
                placeholder="🔍 Filtrar por curso, comisión, aula o rol..." 
                value={workloadFilter} 
                onChange={(e) => {
                  setWorkloadFilter(e.target.value);
                  setWorkloadPage(1);
                }} 
                style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} 
              />
              <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace', flex: '0 0 auto' }}>
                {filteredWorkload.length} registros
              </span>
            </OneLine>
            <div style={{ marginTop: '12px' }}>
              <Table 
                columns={workloadColumns} 
                data={paginatedWorkload} 
                emptyMessage="Sin registros de carga horaria para el período seleccionado." 
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px' }}>
              <span>Página {workloadPage}/{totalWorkloadPages}</span>
              <div style={{ display: 'flex', gap: '6px' }}>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div>Docente: <strong>{payrollToPay.teacher?.lastName}, {payrollToPay.teacher?.firstName}</strong></div>
              <div>Período: <strong style={{ fontFamily: 'monospace' }}>{String(payrollToPay.periodMonth).padStart(2, '0')}/{payrollToPay.periodYear}</strong></div>
              <div style={{ marginTop: '4px', fontSize: '14px' }}>
                Monto a Pagar: <strong style={{ fontFamily: 'monospace', color: '#059669' }}>{formatCurrency(payrollToPay.netAmount)}</strong>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                Medio de Pago
              </label>
              <select 
                value={paymentMethod} 
                onChange={(e) => setPaymentMethod(e.target.value)} 
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 700 }}
              >
                <option value="TRANSFER">🏦 Transferencia Bancaria</option>
                <option value="CASH">💵 Efectivo (Caja Chica)</option>
              </select>
            </div>

            <p style={{ margin: 0, fontSize: '11px', color: '#64748b', fontStyle: 'italic' }}>
              ℹ️ Al confirmar, la liquidación pasará a estado <strong>PAGADA</strong> y se registrará automáticamente un egreso por {formatCurrency(payrollToPay.netAmount)} en la tesorería.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
              <Button variant="outline" onClick={() => setIsPaymentModalOpen(false)} disabled={loading}>Cancelar</Button>
              <Button variant="primary" onClick={handleConfirmPayment} isLoading={loading}>Confirmar Pago</Button>
            </div>
          </div>
        </Modal>
      )}

      <PayrollPreviewModal isOpen={isPreviewModalOpen} onClose={() => setIsPreviewModalOpen(false)} previewData={preview} onConfirm={handleConfirm} isLoading={loading} />
      <PayrollDetailModal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} payroll={selectedPayroll} onApprove={handleApproveDraft} isLoading={loading} />
      <WorkHoursSummaryModal isOpen={isSummaryModalOpen} onClose={() => setIsSummaryModalOpen(false)} workedHours={auditHours} />
    </div>
  );
}

export default PayrollPage;