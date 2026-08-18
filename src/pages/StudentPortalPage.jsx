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
    { key: 'amount', label: 'Monto', align: 'right', render: (row) => <span style={{ fontFamily: 'monospace', fontWeight: 700, color: row.type === 'DEBIT' ? '#e11d48' : '#059669' }}>{row.type === 'DEBIT' ? '-' : '+'}{formatCurrency(row.amount)}</span> }
  ];

  const receiptColumns = [
    { key: 'receiptNumber', label: 'Nº Recibo', render: (row) => <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>#{row.receiptNumber || row.id}</span> },
    { key: 'issueDate', label: 'Fecha', render: (row) => formatDate(row.issueDate || row.createdAt) },
    { key: 'totalAmount', label: 'Total', render: (row) => <strong style={{ fontFamily: 'monospace', color: '#059669' }}>{formatCurrency(row.totalAmount)}</strong> },
    { key: 'paymentMethod', label: 'Pago', render: (row) => <Badge variant="info">{row.paymentMethod}</Badge> },
    { key: 'actions', label: 'Acciones', align: 'right', render: (row) => <Button size="sm" variant="outline" onClick={() => setSelectedReceipt(row)}>👁 Ver</Button> }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <OneLine>
        <div>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Portal Autogestión Alumno</h2>
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Estado de cuenta, recibos, horarios y asistencias</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleOpenProfileModal} style={{ marginLeft: 'auto' }}>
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

      {activeTab === 'ctaCte' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <TwoCol>
            <div style={{ padding: '14px', borderRadius: '12px', border: summary.isUpToDate ? '1px solid #bbf7d0' : '1px solid #fecdd3', background: summary.isUpToDate ? '#f0fdf4' : '#fff1f2' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Situación Arancelaria</span>
              <div style={{ fontSize: '18px', fontWeight: 900, color: summary.isUpToDate ? '#15803d' : '#be123c' }}>{summary.isUpToDate ? 'Al Día' : 'Saldo Pendiente'}</div>
            </div>
            <div style={{ padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#fff' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Saldo Actual</span>
              <div style={{ fontSize: '18px', fontFamily: 'monospace', fontWeight: 900, color: summary.currentBalance > 0 ? '#e11d48' : '#059669' }}>{formatCurrency(summary.currentBalance)}</div>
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
              <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace', flex: '0 0 auto' }}>
                {filteredTransactions.length} registros
              </span>
            </OneLine>
            <Table columns={transactionColumns} data={paginatedTransactions} loading={loading} emptyMessage="No hay movimientos." />
            {totalTxPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '12px' }}>
                <span style={{ color: '#64748b' }}>Página {txPage} de {totalTxPages}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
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
              <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace', flex: '0 0 auto' }}>
                {filteredReceipts.length} recibos
              </span>
            </OneLine>
            <Table columns={receiptColumns} data={paginatedReceipts} loading={loading} emptyMessage="No hay recibos registrados." />
            {totalReceiptPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '12px' }}>
                <span style={{ color: '#64748b' }}>Página {receiptPage} de {totalReceiptPages}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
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
                <div key={e.id} style={{ background: '#fff', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <OneLine>
                    <span style={{ fontWeight: 700, color: '#0284c7', fontSize: '13px' }}>{e.commission?.course?.name}</span>
                    <Badge variant="success" showDot>Inscripto</Badge>
                  </OneLine>
                  <div style={{ fontSize: '12px', color: '#475569', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                    <div>📌 Comisión: {e.commission?.name}</div>
                    <div>📍 Aula: {e.commission?.room?.name || (e.commission?.schedules?.[0]?.room?.name || 'Por asignar')}</div>
                    <div>👤 Profesor: {e.commission?.teacher ? `${e.commission.teacher.lastName}, ${e.commission.teacher.firstName}` : 'Por asignar'}</div>
                  </div>
                </div>
              ))}
            </TwoCol>
          ) : (
            <div style={{ textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', padding: '24px', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
              No estás inscripto en ninguna comisión activa.
            </div>
          )}
        </div>
      )}

      {activeTab === 'schedule' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
          {DAYS_HEADER.map((day) => {
            const dayClasses = schedule?.[day.id] || [];
            return (
              <div key={day.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                <div style={{ background: '#0f172a', color: '#38bdf8', padding: '8px', fontWeight: 700, fontSize: '12px', textAlign: 'center' }}>
                  {day.name}
                </div>
                <div style={{ padding: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {dayClasses.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', padding: '12px', fontSize: '11px' }}>
                      Sin clases
                    </div>
                  ) : (
                    dayClasses.map((item, idx) => (
                      <div key={idx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px' }}>
                        <span style={{ fontSize: '10px', fontWeight: 700, background: '#e0f2fe', color: '#0369a1', padding: '2px 6px', borderRadius: '999px' }}>
                          {item.startTime} - {item.endTime}
                        </span>
                        <div style={{ fontWeight: 700, fontSize: '12px', marginTop: '4px' }}>{item.courseName}</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>📍 {item.roomName}</div>
                        <div style={{ fontSize: '10px', color: '#94a3b8' }}>👤 {item.teacherName}</div>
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <ThreeCol>
            <div style={{ padding: '14px', borderRadius: '12px', background: '#f0f9ff', border: '1px solid #bae6fd' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#0369a1' }}>Presentismo</span>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#0284c7' }}>{attendance?.summary?.percentage || 100}%</div>
            </div>
            <div style={{ padding: '14px', borderRadius: '12px', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#15803d' }}>Asistidas</span>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#16a34a' }}>{attendance?.summary?.present || 0}</div>
            </div>
            <div style={{ padding: '14px', borderRadius: '12px', background: '#fff1f2', border: '1px solid #fecdd3' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#9f1239' }}>Inasistencias</span>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#e11d48' }}>{attendance?.summary?.absent || 0}</div>
            </div>
          </ThreeCol>

          <FormSection title="Historial Detallado Clases" icon="📋">
            <OneLine style={{ marginBottom: '10px' }}>
              <Input 
                placeholder="🔍 Buscar por curso, comisión o aula..." 
                value={attSearch} 
                onChange={(e) => { setAttSearch(e.target.value); setAttPage(1); }} 
              />
              <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace', flex: '0 0 auto' }}>
                {filteredAttRecords.length} clases
              </span>
            </OneLine>
            <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
              <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
                <thead style={{ background: '#0f172a', color: '#38bdf8', fontSize: '11px', textTransform: 'uppercase' }}>
                  <tr>
                    <th style={{ padding: '10px' }}>Fecha</th>
                    <th style={{ padding: '10px' }}>Curso/Comisión</th>
                    <th style={{ padding: '10px' }}>Aula</th>
                    <th style={{ padding: '10px', textAlign: 'center' }}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedAttRecords.length > 0 ? (
                    paginatedAttRecords.map((r) => (
                      <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px', fontFamily: 'monospace', fontWeight: 700 }}>{formatDate(r.date)}</td>
                        <td style={{ padding: '10px', fontWeight: 600 }}>{r.commission?.course?.name} ({r.commission?.name})</td>
                        <td style={{ padding: '10px', color: '#64748b' }}>📍 {r.commission?.room?.name || 'Aula'}</td>
                        <td style={{ padding: '10px', textAlign: 'center' }}>
                          <Badge variant={r.status === 'PRESENT' ? 'success' : r.status === 'ABSENT' ? 'danger' : 'warning'} showDot>
                            {r.status === 'PRESENT' ? 'Presente' : r.status === 'ABSENT' ? 'Ausente' : 'Justificado'}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={4} style={{ padding: '16px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic' }}>Sin registros.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {totalAttPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '12px' }}>
                <span style={{ color: '#64748b' }}>Página {attPage} de {totalAttPages}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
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
        {profileMessage && <div style={{ padding: '10px', background: '#dcfce7', border: '1px solid #86efac', color: '#15803d', borderRadius: '8px', fontWeight: 700, fontSize: '12px', marginBottom: '10px' }}>{profileMessage}</div>}
        {profileError && <div style={{ padding: '10px', background: '#ffe4e6', border: '1px solid #fda4af', color: '#9f1239', borderRadius: '8px', fontWeight: 700, fontSize: '12px', marginBottom: '10px' }}>{profileError}</div>}
        
        <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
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
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
            <Button type="button" variant="outline" onClick={() => setIsProfileModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="primary" isLoading={savingProfile}>💾 Guardar Cambios</Button>
          </div>
        </form>
      </Modal>

      <ReceiptDetailModal isOpen={!!selectedReceipt} onClose={() => setSelectedReceipt(null)} receipt={selectedReceipt} />
    </div>
  );
}