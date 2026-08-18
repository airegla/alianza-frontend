/**
 * Nombre: StudentPortalPage.jsx
 * Ruta relativa: frontend/src/pages/StudentPortalPage.jsx
 * Descripción: Portal del alumno con buscadores y paginadores integrados en Estado de Cuenta
 *              y Asistencias, renderizado robusto de Horarios por turno y Ficha en Modal.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  getStudentCtaCte, 
  getStudentReceipts, 
  getStudentSchedule, 
  getStudentAttendance, 
  getStudentCourses, 
  getStudentProfile, 
  updateStudentProfile 
} from '../api/studentApi';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { TwoCol, ThreeCol, OneLine, FormSection } from '../ui/FormLayout';
import ReceiptDetailModal from '../blocks/ReceiptDetailModal';
import { formatCurrency, formatDate } from '../utils/formatters';
import '../styles/StudentPortalPage.css';

const DAYS_HEADER = [
  { id: 1, name: 'Lunes' },
  { id: 2, name: 'Martes' },
  { id: 3, name: 'Miércoles' },
  { id: 4, name: 'Jueves' },
  { id: 5, name: 'Viernes' },
  { id: 6, name: 'Sábado' }
];

const ITEMS_PER_PAGE = 8;

export default function StudentPortalPage() {
  const [activeTab, setActiveTab] = useState('ctaCte');
  const [ctaCteData, setCtaCteData] = useState(null);
  const [receipts, setReceipts] = useState([]);
  const [schedule, setSchedule] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Ficha en Modal
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ 
    firstName: '', lastName: '', dni: '', birthDate: '', phone: '', email: '', currentPassword: '', newPassword: '' 
  });
  const [profileMessage, setProfileMessage] = useState(null);
  const [profileError, setProfileError] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Buscadores y Paginadores
  const [txSearch, setTxSearch] = useState('');
  const [txPage, setTxPage] = useState(1);

  const [receiptSearch, setReceiptSearch] = useState('');
  const [receiptPage, setReceiptPage] = useState(1);

  const [attSearch, setAttSearch] = useState('');
  const [attPage, setAttPage] = useState(1);

  useEffect(() => { loadPortalData(); }, [activeTab]);

  const loadPortalData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'ctaCte') {
        const [ctaRes, recRes] = await Promise.all([
          getStudentCtaCte().catch(() => null),
          getStudentReceipts().catch(() => [])
        ]);
        setCtaCteData(ctaRes);
        setReceipts(Array.isArray(recRes) ? recRes : recRes?.data || []);
      } else if (activeTab === 'courses') {
        const crsRes = await getStudentCourses().catch(() => []);
        setCourses(Array.isArray(crsRes) ? crsRes : crsRes?.data || []);
      } else if (activeTab === 'schedule') {
        const schedRes = await getStudentSchedule().catch(() => null);
        setSchedule(schedRes);
      } else if (activeTab === 'attendance') {
        const attRes = await getStudentAttendance().catch(() => null);
        setAttendance(attRes);
      }
    } finally { 
      setLoading(false); 
    }
  };

  const handleOpenProfileModal = async () => {
    const profRes = await getStudentProfile().catch(() => null);
    if (profRes) {
      setProfileForm({
        firstName: profRes.firstName || '',
        lastName: profRes.lastName || '',
        dni: profRes.dni || '',
        birthDate: profRes.birthDate ? new Date(profRes.birthDate).toISOString().split('T')[0] : '',
        phone: profRes.phone || '',
        email: profRes.email || '',
        currentPassword: '',
        newPassword: ''
      });
    }
    setProfileMessage(null);
    setProfileError(null);
    setIsProfileModalOpen(true);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);
    setProfileError(null);
    try {
      await updateStudentProfile(profileForm);
      setProfileMessage('¡Ficha actualizada correctamente!');
      setProfileForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      setTimeout(() => setIsProfileModalOpen(false), 2000);
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Error al actualizar la ficha');
    } finally {
      setSavingProfile(false);
    }
  };

  // Filtrado y Paginación — Movimientos Cta Cte
  const transactions = ctaCteData?.transactions || [];
  const filteredTransactions = useMemo(() => {
    if (!txSearch.trim()) return transactions;
    const term = txSearch.toLowerCase();
    return transactions.filter(t => (t.concept || '').toLowerCase().includes(term));
  }, [transactions, txSearch]);

  const totalTxPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE) || 1;
  const paginatedTransactions = useMemo(() => {
    const start = (txPage - 1) * ITEMS_PER_PAGE;
    return filteredTransactions.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTransactions, txPage]);

  // Filtrado y Paginación — Recibos
  const filteredReceipts = useMemo(() => {
    if (!receiptSearch.trim()) return receipts;
    const term = receiptSearch.toLowerCase();
    return receipts.filter(r => String(r.receiptNumber || r.id || '').toLowerCase().includes(term));
  }, [receipts, receiptSearch]);

  const totalReceiptPages = Math.ceil(filteredReceipts.length / ITEMS_PER_PAGE) || 1;
  const paginatedReceipts = useMemo(() => {
    const start = (receiptPage - 1) * ITEMS_PER_PAGE;
    return filteredReceipts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredReceipts, receiptPage]);

  // Filtrado y Paginación — Historial de Asistencias
  const attRecords = attendance?.records || [];
  const filteredAttRecords = useMemo(() => {
    if (!attSearch.trim()) return attRecords;
    const term = attSearch.toLowerCase();
    return attRecords.filter(r => {
      const course = `${r.commission?.course?.name || ''} ${r.commission?.name || ''}`.toLowerCase();
      const room = (r.commission?.room?.name || '').toLowerCase();
      return course.includes(term) || room.includes(term);
    });
  }, [attRecords, attSearch]);

  const totalAttPages = Math.ceil(filteredAttRecords.length / ITEMS_PER_PAGE) || 1;
  const paginatedAttRecords = useMemo(() => {
    const start = (attPage - 1) * ITEMS_PER_PAGE;
    return filteredAttRecords.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredAttRecords, attPage]);

  const summary = ctaCteData?.summary || { currentBalance: 0, isUpToDate: true };

  const transactionColumns = [
    { key: 'createdAt', label: 'Fecha', render: (row) => formatDate(row.createdAt) },
    { key: 'concept', label: 'Concepto' },
    { key: 'type', label: 'Tipo', render: (row) => <Badge variant={row.type === 'DEBIT' ? 'warning' : 'success'} showDot>{row.type === 'DEBIT' ? 'Cargo' : 'Pago'}</Badge> },
    { key: 'amount', label: 'Monto', align: 'right', render: (row) => <span className={row.type === 'DEBIT' ? 'student-balance-val-danger' : 'student-balance-val-success'}>{row.type === 'DEBIT' ? '-' : '+'}{formatCurrency(row.amount)}</span> }
  ];

  const receiptColumns = [
    { key: 'receiptNumber', label: 'Nº Recibo', render: (row) => <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>#{row.receiptNumber || row.id}</span> },
    { key: 'issueDate', label: 'Fecha', render: (row) => formatDate(row.issueDate || row.createdAt) },
    { key: 'totalAmount', label: 'Total', render: (row) => <strong className="student-balance-val-success">{formatCurrency(row.totalAmount)}</strong> },
    { key: 'paymentMethod', label: 'Pago', render: (row) => <Badge variant="info">{row.paymentMethod}</Badge> },
    { key: 'actions', label: 'Acciones', align: 'right', render: (row) => <Button size="sm" variant="outline" onClick={() => setSelectedReceipt(row)}>👁 Ver</Button> }
  ];

  return (
    <div className="student-portal-container">
      <OneLine>
        <div>
          <h2 className="student-title">Portal Autogestión Alumno</h2>
          <p className="student-subtitle">Estado de cuenta, recibos, horarios y asistencias</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleOpenProfileModal} className="student-profile-btn">
          👤 Mi Ficha
        </Button>
      </OneLine>

      <OneLine gap={8}>
        {[
          { k: 'ctaCte', l: '💳 Estado Cuenta' },
          { k: 'courses', l: '📚 Mis Cursos' },
          { k: 'schedule', l: '🗓 Horario' },
          { k: 'attendance', l: '📋 Asistencias' }
        ].map(t => (
          <button 
            key={t.k} 
            onClick={() => setActiveTab(t.k)} 
            className={`student-tab-chip ${activeTab === t.k ? 'active' : ''}`}
          >
            {t.l}
          </button>
        ))}
      </OneLine>

      {activeTab === 'ctaCte' && (
        <div className="student-section-space">
          <TwoCol>
            <div className={summary.isUpToDate ? 'student-status-card-ok' : 'student-status-card-pending'}>
              <span className="student-status-label">Situación Arancelaria</span>
              <div className={summary.isUpToDate ? 'student-status-val-ok' : 'student-status-val-pending'}>{summary.isUpToDate ? 'Al Día' : 'Saldo Pendiente'}</div>
            </div>
            <div className="student-balance-card">
              <span className="student-status-label">Saldo Actual</span>
              <div className={summary.currentBalance > 0 ? 'student-balance-val-danger' : 'student-balance-val-success'}>{formatCurrency(summary.currentBalance)}</div>
            </div>
          </TwoCol>

          {/* Historial de Movimientos */}
          <FormSection title="Historial Movimientos Cta Cte" icon="💳">
            <OneLine style={{ marginBottom: '10px' }}>
              <Input 
                placeholder="🔍 Buscar por concepto..." 
                value={txSearch} 
                onChange={(e) => { setTxSearch(e.target.value); setTxPage(1); }} 
              />
              <span className="student-search-count">
                {filteredTransactions.length} registros
              </span>
            </OneLine>
            <Table columns={transactionColumns} data={paginatedTransactions} loading={loading} emptyMessage="No hay movimientos." />
            {totalTxPages > 1 && (
              <div className="student-pagination-bar">
                <span className="student-status-label" style={{ color: 'inherit' }}>Página {txPage} de {totalTxPages}</span>
                <div className="student-pagination-controls">
                  <Button size="sm" variant="outline" disabled={txPage === 1} onClick={() => setTxPage(p => p - 1)}>Anterior</Button>
                  <Button size="sm" variant="outline" disabled={txPage === totalTxPages} onClick={() => setTxPage(p => p + 1)}>Siguiente</Button>
                </div>
              </div>
            )}
          </FormSection>

          {/* Comprobantes y Recibos */}
          <FormSection title="Comprobantes y Recibos Emitidos" icon="🧾">
            <OneLine style={{ marginBottom: '10px' }}>
              <Input 
                placeholder="🔍 Buscar por Nº Recibo..." 
                value={receiptSearch} 
                onChange={(e) => { setReceiptSearch(e.target.value); setReceiptPage(1); }} 
              />
              <span className="student-search-count">
                {filteredReceipts.length} recibos
              </span>
            </OneLine>
            <Table columns={receiptColumns} data={paginatedReceipts} loading={loading} emptyMessage="No hay recibos registrados." />
            {totalReceiptPages > 1 && (
              <div className="student-pagination-bar">
                <span className="student-status-label" style={{ color: 'inherit' }}>Página {receiptPage} de {totalReceiptPages}</span>
                <div className="student-pagination-controls">
                  <Button size="sm" variant="outline" disabled={receiptPage === 1} onClick={() => setReceiptPage(p => p - 1)}>Anterior</Button>
                  <Button size="sm" variant="outline" disabled={receiptPage === totalReceiptPages} onClick={() => setReceiptPage(p => p + 1)}>Siguiente</Button>
                </div>
              </div>
            )}
          </FormSection>
        </div>
      )}

      {activeTab === 'courses' && (
        <div>
          {courses.length > 0 ? (
            <TwoCol>
              {courses.map((e) => (
                <div key={e.id} className="student-course-card">
                  <OneLine>
                    <span className="student-course-title">{e.commission?.course?.name}</span>
                    <Badge variant="success" showDot>Inscripto</Badge>
                  </OneLine>
                  <div className="student-course-info">
                    <div>📌 Comisión: {e.commission?.name}</div>
                    <div>📍 Aula: {e.commission?.room?.name || (e.commission?.schedules?.[0]?.room?.name || 'Por asignar')}</div>
                    <div>👤 Profesor: {e.commission?.teacher ? `${e.commission.teacher.lastName}, ${e.commission.teacher.firstName}` : 'Por asignar'}</div>
                  </div>
                </div>
              ))}
            </TwoCol>
          ) : (
            <div className="student-empty-courses">
              No estás inscripto en ninguna comisión activa.
            </div>
          )}
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="student-schedule-grid">
          {DAYS_HEADER.map((day) => {
            const dayClasses = schedule?.[day.id] || [];
            return (
              <div key={day.id} className="student-schedule-day-card">
                <div className="student-schedule-day-header">
                  {day.name}
                </div>
                <div className="student-schedule-day-body">
                  {dayClasses.length === 0 ? (
                    <div className="student-schedule-empty">
                      Sin clases
                    </div>
                  ) : (
                    dayClasses.map((item, idx) => (
                      <div key={idx} className="student-schedule-item">
                        <span className="student-schedule-time">
                          {item.startTime} - {item.endTime}
                        </span>
                        <div className="student-schedule-course">{item.courseName}</div>
                        <div className="student-schedule-room">📍 {item.roomName}</div>
                        <div className="student-schedule-teacher">👤 {item.teacherName}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="student-section-space">
          <ThreeCol>
            <div className="student-kpi-presentism">
              <span className="student-status-label" style={{ color: '#0369a1' }}>Presentismo</span>
              <div className="student-kpi-val-blue">{attendance?.summary?.percentage || 100}%</div>
            </div>
            <div className="student-kpi-attended">
              <span className="student-status-label" style={{ color: '#15803d' }}>Asistidas</span>
              <div className="student-kpi-val-green">{attendance?.summary?.present || 0}</div>
            </div>
            <div className="student-kpi-absent">
              <span className="student-status-label" style={{ color: '#9f1239' }}>Inasistencias</span>
              <div className="student-kpi-val-red">{attendance?.summary?.absent || 0}</div>
            </div>
          </ThreeCol>

          <FormSection title="Historial Detallado Clases" icon="📋">
            <OneLine style={{ marginBottom: '10px' }}>
              <Input 
                placeholder="🔍 Buscar por curso, comisión o aula..." 
                value={attSearch} 
                onChange={(e) => { setAttSearch(e.target.value); setAttPage(1); }} 
              />
              <span className="student-search-count">
                {filteredAttRecords.length} clases
              </span>
            </OneLine>
            <div className="student-table-container">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Curso/Comisión</th>
                    <th>Aula</th>
                    <th style={{ textAlign: 'center' }}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedAttRecords.length > 0 ? (
                    paginatedAttRecords.map((r) => (
                      <tr key={r.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{formatDate(r.date)}</td>
                        <td style={{ fontWeight: 600 }}>{r.commission?.course?.name} ({r.commission?.name})</td>
                        <td style={{ color: '#64748b' }}>📍 {r.commission?.room?.name || 'Aula'}</td>
                        <td style={{ textAlign: 'center' }}>
                          <Badge variant={r.status === 'PRESENT' ? 'success' : r.status === 'ABSENT' ? 'danger' : 'warning'} showDot>
                            {r.status === 'PRESENT' ? 'Presente' : r.status === 'ABSENT' ? 'Ausente' : 'Justificado'}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={4} className="student-schedule-empty" style={{ padding: '16px' }}>Sin registros.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {totalAttPages > 1 && (
              <div className="student-pagination-bar">
                <span className="student-status-label" style={{ color: 'inherit' }}>Página {attPage} de {totalAttPages}</span>
                <div className="student-pagination-controls">
                  <Button size="sm" variant="outline" disabled={attPage === 1} onClick={() => setAttPage(p => p - 1)}>Anterior</Button>
                  <Button size="sm" variant="outline" disabled={attPage === totalAttPages} onClick={() => setAttPage(p => p + 1)}>Siguiente</Button>
                </div>
              </div>
            )}
          </FormSection>
        </div>
      )}

      {/* Modal Ficha Alumno */}
      <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} title="👤 Mi Ficha Alumno" size="lg">
        <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 12px 0' }}>Actualizá tus datos de contacto e información de cuenta.</p>
        {profileMessage && <div className="student-msg-success">{profileMessage}</div>}
        {profileError && <div className="student-msg-error">{profileError}</div>}
        
        <form onSubmit={handleProfileSubmit} className="student-section-space">
          <TwoCol>
            <Input label="Nombre" value={profileForm.firstName} onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })} required />
            <Input label="Apellido" value={profileForm.lastName} onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })} required />
          </TwoCol>
          <TwoCol>
            <Input label="DNI / Documento" value={profileForm.dni} onChange={(e) => setProfileForm({ ...profileForm, dni: e.target.value })} />
            <Input label="Fecha Nacimiento" type="date" value={profileForm.birthDate} onChange={(e) => setProfileForm({ ...profileForm, birthDate: e.target.value })} />
          </TwoCol>
          <TwoCol>
            <Input label="Celular / Teléfono" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
            <Input label="Correo Electrónico" type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} required />
          </TwoCol>
          <FormSection title="Cambiar Contraseña (Opcional)" icon="🔒">
            <TwoCol>
              <Input label="Contraseña Actual" type="password" placeholder="Obligatoria si cambiás" value={profileForm.currentPassword} onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })} />
              <Input label="Nueva Contraseña" type="password" placeholder="Mín 6 caracteres" value={profileForm.newPassword} onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })} />
            </TwoCol>
          </FormSection>
          <div className="student-modal-actions">
            <Button type="button" variant="outline" onClick={() => setIsProfileModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="primary" isLoading={savingProfile}>💾 Guardar Cambios</Button>
          </div>
        </form>
      </Modal>

      <ReceiptDetailModal isOpen={!!selectedReceipt} onClose={() => setSelectedReceipt(null)} receipt={selectedReceipt} />
    </div>
  );
}
