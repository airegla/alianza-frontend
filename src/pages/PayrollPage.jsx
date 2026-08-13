import React, { useState, useEffect, useMemo } from 'react';
import '../styles/PayrollPage.css';
import { payrollApi } from '../api/payrollApi';
import { getUsers } from '../api/userApi';
import { getWorkedHoursDetail } from '../api/teacherApi';
import { PayrollPreviewModal } from '../blocks/PayrollPreviewModal';
import PayrollDetailModal from '../blocks/PayrollDetailModal';
import WorkHoursSummaryModal from '../blocks/WorkHoursSummaryModal';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { formatCurrency } from '../utils/formatters';

const ITEMS_PER_PAGE = 8;

export function PayrollPage() {
  const [activeTab, setActiveTab] = useState('simulator'); // 'simulator' | 'history' | 'workload'

  // Datos del Simulador
  const [teachers, setTeachers] = useState([]);
  const [teacherId, setTeacherId] = useState('');
  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [type, setType] = useState('REGULAR');

  const [preview, setPreview] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  const [payrollsList, setPayrollsList] = useState([]);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Estados para Auditoría de Carga Horaria (Admin)
  const [auditTeacherId, setAuditTeacherId] = useState('');
  const [auditMonth, setAuditMonth] = useState(String(new Date().getMonth() + 1));
  const [auditYear, setAuditYear] = useState(String(new Date().getFullYear()));
  const [auditHours, setAuditHours] = useState(null);
  const [workloadFilter, setWorkloadFilter] = useState('');
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);

  // Filtros de Histórico
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState(String(new Date().getFullYear()));
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadTeachers();
    fetchPayrolls();
  }, []);

  useEffect(() => {
    fetchPayrolls();
  }, [filterMonth, filterYear, filterStatus]);

  useEffect(() => {
    if (activeTab === 'workload' && auditTeacherId) {
      loadTeacherWorkload();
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
    } catch (err) {
      console.error('Error al cargar la nómina de docentes:', err);
    }
  };

  const fetchPayrolls = async () => {
    try {
      const params = {};
      if (filterMonth) params.month = filterMonth;
      if (filterYear) params.year = filterYear;
      if (filterStatus) params.status = filterStatus;

      const res = await payrollApi.getPayrolls(params);
      setPayrollsList(res.data || []);
    } catch (err) {
      console.error('Error al obtener liquidaciones:', err);
    }
  };

  const loadTeacherWorkload = async () => {
    if (!auditTeacherId) return;
    try {
      const data = await getWorkedHoursDetail(auditMonth, auditYear, auditTeacherId);
      setAuditHours(data);
    } catch (err) {
      console.error('Error al cargar carga horaria:', err);
    }
  };

  // Previsualización / Simulación
  const handlePreview = async (e) => {
    e.preventDefault();
    if (!teacherId) return alert('Por favor seleccioná un docente.');

    setLoading(true);
    try {
      const res = await payrollApi.previewPayroll({ teacherId, month, year, type });
      setPreview(res.data);
      setIsPreviewModalOpen(true);
    } catch (err) {
      alert(err.message || 'Error al calcular previsualización.');
    } finally {
      setLoading(false);
    }
  };

  // Aprobar y Guardar Liquidación
  const handleConfirm = async () => {
    setLoading(true);
    try {
      await payrollApi.createPayroll({ teacherId, month, year, type });
      alert('¡Liquidación aprobada y registrada correctamente!');
      setIsPreviewModalOpen(false);
      setPreview(null);
      await fetchPayrolls();
      setActiveTab('history');
    } catch (err) {
      alert(err.message || 'Error al confirmar la liquidación.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await payrollApi.updatePayrollStatus(id, newStatus);
      alert(`Liquidación marcada como: ${newStatus === 'PAID' ? 'PAGADA' : 'APROBADA'}`);
      fetchPayrolls();
    } catch (err) {
      alert('Error al actualizar el estado de la liquidación.');
    }
  };

  const handleOpenDetail = async (id) => {
    try {
      const res = await payrollApi.getPayrollById(id);
      setSelectedPayroll(res.data);
      setIsDetailModalOpen(true);
    } catch (err) {
      alert('Error al obtener el detalle de la liquidación.');
    }
  };

  const handleDelete = async (row) => {
    const teacherName = row.teacher ? `${row.teacher.lastName}, ${row.teacher.firstName}` : 'Docente';
    const periodStr = `${String(row.periodMonth).padStart(2, '0')}/${row.periodYear}`;

    if (
      window.confirm(
        `¿Estás seguro de que deseas eliminar la liquidación de ${teacherName} para el período ${periodStr}?`
      )
    ) {
      try {
        await payrollApi.deletePayroll(row.id);
        alert('Liquidación eliminada correctamente.');
        fetchPayrolls();
      } catch (err) {
        alert('Error al eliminar la liquidación.');
      }
    }
  };

  const filteredPayrolls = useMemo(() => {
    return payrollsList.filter((p) => {
      const teacherFullName = `${p.teacher?.lastName || ''} ${p.teacher?.firstName || ''} ${p.teacher?.dni || ''}`.toLowerCase();
      return !searchTerm || teacherFullName.includes(searchTerm.toLowerCase());
    });
  }, [payrollsList, searchTerm]);

  const paginatedPayrolls = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPayrolls.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPayrolls, currentPage]);

  const totalPages = Math.ceil(filteredPayrolls.length / ITEMS_PER_PAGE) || 1;
  const totalPeriodLiquidated = filteredPayrolls.reduce((acc, p) => acc + Number(p.netAmount || 0), 0);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return <Badge variant="success">💵 PAGADA</Badge>;
      case 'APPROVED':
        return <Badge variant="info">✔️ APROBADA</Badge>;
      default:
        return <Badge variant="warning">📝 BORRADOR</Badge>;
    }
  };

  const tableColumns = [
    { key: 'id', label: 'ID', render: (r) => <span className="font-mono text-xs text-slate-500">#{r.id}</span> },
    {
      key: 'teacher',
      label: 'Docente / Profesor',
      render: (r) => (
        <strong>
          {r.teacher?.lastName}, {r.teacher?.firstName}
        </strong>
      ),
    },
    { key: 'period', label: 'Período', render: (r) => `${String(r.periodMonth).padStart(2, '0')}/${r.periodYear}` },
    {
      key: 'type',
      label: 'Modalidad',
      render: (r) => <span className="text-xs text-slate-600">{r.type === 'REGULAR' ? 'Ordinaria' : 'Receso'}</span>,
    },
    {
      key: 'netAmount',
      label: 'Monto Neto ($)',
      render: (r) => <span className="font-mono font-bold text-emerald-700">{formatCurrency(r.netAmount)}</span>,
    },
    { key: 'status', label: 'Estado', render: (r) => getStatusBadge(r.status) },
    {
      key: 'actions',
      label: 'Acciones',
      render: (r) => (
        <div className="flex gap-1 items-center">
          <Button size="sm" variant="secondary" onClick={() => handleOpenDetail(r.id)}>
            👁 Recibo
          </Button>

          {r.status === 'APPROVED' && (
            <Button size="sm" variant="primary" onClick={() => handleStatusChange(r.id, 'PAID')}>
              💵 Marcar Pagada
            </Button>
          )}

          <Button size="sm" variant="danger" onClick={() => handleDelete(r)}>
            🗑️
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="payroll-page container space-y-5">
      <div className="page-header">
        <div>
          <h2>Liquidación y Carga Horaria Docente</h2>
          <p className="subtitle">Gestión de haberes, seguimiento de horas dictadas e impresión de recibos</p>
        </div>
      </div>

      <div className="finance-tabs-bar">
        <button
          className={`finance-tab-btn ${activeTab === 'simulator' ? 'active' : ''}`}
          onClick={() => setActiveTab('simulator')}
        >
          ⚙️ Simulador / Generador
        </button>
        <button
          className={`finance-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          📋 Histórico de Liquidaciones ({filteredPayrolls.length})
        </button>
        <button
          className={`finance-tab-btn ${activeTab === 'workload' ? 'active' : ''}`}
          onClick={() => setActiveTab('workload')}
        >
          ⏱ Seguimiento Carga Horaria
        </button>
      </div>

      {/* PESTAÑA 1: SIMULADOR */}
      {activeTab === 'simulator' && (
        <div className="space-y-4">
          <form onSubmit={handlePreview} className="payroll-card space-y-4">
            <h3 className="payroll-card-title">Configuración de Liquidación a Calcular</h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Docente / Profesor</label>
                <select
                  value={teacherId}
                  onChange={(e) => setTeacherId(e.target.value)}
                  className="select-input w-full"
                  required
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.lastName}, {t.firstName} (DNI: {t.dni || 'S/D'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Mes</label>
                <select value={month} onChange={(e) => setMonth(e.target.value)} className="select-input w-full">
                  {[...Array(12)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {String(i + 1).padStart(2, '0')} -{' '}
                      {new Date(2026, i, 1).toLocaleString('es-ES', { month: 'long' }).toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Año</label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="select-input w-full font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Modalidad</label>
                <select value={type} onChange={(e) => setType(e.target.value)} className="select-input w-full">
                  <option value="REGULAR">Ordinaria (Cobranza Efectiva)</option>
                  <option value="VACATION">Receso Estival / Invernal</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-200">
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Calculando...' : '🔍 Previsualizar Liquidación'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* PESTAÑA 2: HISTÓRICO */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="payroll-kpi-grid">
            <div className="payroll-kpi-card">
              <span className="payroll-kpi-label">💰 Total Liquidado Registrado</span>
              <div className="payroll-kpi-value accent">{formatCurrency(totalPeriodLiquidated)}</div>
            </div>
            <div className="payroll-kpi-card">
              <span className="payroll-kpi-label">📄 Cantidad de Recibos</span>
              <div className="payroll-kpi-value">{filteredPayrolls.length}</div>
            </div>
          </div>

          <div className="payroll-card space-y-3">
            <div className="filter-bar">
              <div className="filter-group flex-1 min-w-[180px]">
                <input
                  type="text"
                  placeholder="🔍 Buscar por docente o DNI..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="filter-input w-full"
                />
              </div>

              <div className="filter-group">
                <span>Estado:</span>
                <select
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="filter-select"
                >
                  <option value="">Todos los Estados</option>
                  <option value="APPROVED">Aprobadas</option>
                  <option value="PAID">Pagadas</option>
                  <option value="DRAFT">Borradores</option>
                </select>
              </div>

              <div className="filter-group">
                <span>Mes:</span>
                <select
                  value={filterMonth}
                  onChange={(e) => {
                    setFilterMonth(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="filter-select"
                >
                  <option value="">Todos los Meses</option>
                  {[...Array(12)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {String(i + 1).padStart(2, '0')} -{' '}
                      {new Date(2026, i, 1).toLocaleString('es-ES', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <span>Año:</span>
                <input
                  type="number"
                  value={filterYear}
                  onChange={(e) => {
                    setFilterYear(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="filter-input w-24 font-mono font-bold"
                />
              </div>
            </div>

            <Table columns={tableColumns} data={paginatedPayrolls} emptyMessage="No hay liquidaciones." />

            <div className="pagination-container">
              <span>
                Página {currentPage} de {totalPages} ({filteredPayrolls.length} registros)
              </span>
              <div className="pagination-controls">
                <button
                  className="page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  Anterior
                </button>
                <button
                  className="page-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA 3: SEGUIMIENTO CARGA HORARIA (ADMIN) */}
      {activeTab === 'workload' && (
        <div className="space-y-4">
          {/* Encabezado: Título a la izquierda + Detalle del mes a la derecha */}
          <div className="payroll-card p-4 flex flex-wrap items-center justify-between gap-4">
            <h3 className="payroll-card-title m-0 text-base">Auditoría de Carga Horaria Docente</h3>

            <div className="flex flex-wrap items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <h4 className="font-bold text-xs text-slate-800 m-0">
                Detalle Diario de Clases del Mes ({auditHours?.period || `${String(auditMonth).padStart(2, '0')}/${auditYear}`})
              </h4>
              {auditHours && (
                <div className="text-xs text-slate-600 font-mono space-x-2 border-l border-slate-300 pl-3">
                  <span>Horas Neto: <strong className="text-sky-700">{auditHours.netHours} hs</strong></span>
                  <span>|</span>
                  <span>Estimación: <strong className="text-emerald-700">{formatCurrency(auditHours.estimatedTotalAmount)}</strong></span>
                </div>
              )}
            </div>
          </div>

          {/* Bloque de Selección de Docente, Mes y Año + Botón "Ver Resumen" a la derecha */}
          <div className="payroll-card p-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1 min-w-[280px]">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Docente a Auditar</label>
                  <select
                    value={auditTeacherId}
                    onChange={(e) => setAuditTeacherId(e.target.value)}
                    className="select-input w-full font-medium"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.lastName}, {t.firstName} (DNI: {t.dni || 'S/D'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Mes</label>
                  <select
                    value={auditMonth}
                    onChange={(e) => setAuditMonth(e.target.value)}
                    className="select-input w-full"
                  >
                    {[...Array(12)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {String(i + 1).padStart(2, '0')} -{' '}
                        {new Date(2026, i, 1).toLocaleString('es-ES', { month: 'long' }).toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Año</label>
                  <input
                    type="number"
                    value={auditYear}
                    onChange={(e) => setAuditYear(e.target.value)}
                    className="select-input w-full font-mono font-bold"
                  />
                </div>
              </div>

              {auditHours && (
                <div className="pt-2 md:pt-0">
                  <Button variant="secondary" size="sm" onClick={() => setIsSummaryModalOpen(true)}>
                    📊 Ver Resumen de Carga Horaria
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Buscador + Tabla de Clases */}
          <div className="payroll-card space-y-3">
            {/* Buscador justo antes de la tabla */}
            <div className="filter-bar p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-3">
              <div className="filter-group flex-1">
                <span className="text-xs font-bold text-slate-600">🔍 Buscar Clase:</span>
                <input
                  type="text"
                  placeholder="Filtrar por curso, comisión, aula o rol..."
                  value={workloadFilter}
                  onChange={(e) => setWorkloadFilter(e.target.value)}
                  className="filter-input text-xs w-full max-w-md"
                />
              </div>
            </div>

            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 font-semibold text-slate-700">
                <tr>
                  <th className="p-2.5 border-b">Fecha</th>
                  <th className="p-2.5 border-b">Calidad</th>
                  <th className="p-2.5 border-b">Curso / Comisión</th>
                  <th className="p-2.5 border-b">Aula</th>
                  <th className="p-2.5 border-b">Horas</th>
                  <th className="p-2.5 border-b">Subtotal ($)</th>
                  <th className="p-2.5 border-b">Observaciones</th>
                </tr>
              </thead>
              <tbody>
                {auditHours?.detail && auditHours.detail.length > 0 ? (
                  auditHours.detail
                    .filter((row) => {
                      if (!workloadFilter.trim()) return true;
                      const term = workloadFilter.toLowerCase();
                      return (
                        (row.courseName || '').toLowerCase().includes(term) ||
                        (row.commissionName || '').toLowerCase().includes(term) ||
                        (row.role || '').toLowerCase().includes(term) ||
                        (row.roomName || '').toLowerCase().includes(term)
                      );
                    })
                    .map((row) => (
                      <tr key={row.id} className="border-b hover:bg-slate-50">
                        <td className="p-2.5 font-mono font-bold">{row.date}</td>
                        <td className="p-2.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              row.role === 'TITULAR'
                                ? 'bg-sky-100 text-sky-800'
                                : row.role === 'SUPLENTE'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {row.role}
                          </span>
                        </td>
                        <td className="p-2.5 font-medium">{row.courseName} ({row.commissionName})</td>
                        <td className="p-2.5 text-slate-600">{row.roomName || '-'}</td>
                        <td className="p-2.5 font-bold font-mono">{row.hours} hs</td>
                        <td className="p-2.5 font-bold text-emerald-700 font-mono">{formatCurrency(row.estimatedAmount)}</td>
                        <td className="p-2.5 text-slate-500">{row.notes || '-'}</td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-slate-400 italic">
                      No se encontraron clases o registros de carga horaria para los filtros seleccionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODALES */}
      <PayrollPreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        previewData={preview}
        onConfirm={handleConfirm}
        isLoading={loading}
      />

      <PayrollDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        payroll={selectedPayroll}
      />

      <WorkHoursSummaryModal
        isOpen={isSummaryModalOpen}
        onClose={() => setIsSummaryModalOpen(false)}
        workedHours={auditHours}
      />
    </div>
  );
}

export default PayrollPage;