import React, { useState, useEffect } from 'react';
import '../styles/StudentPortal.css';
import {
  getStudentCtaCte,
  getStudentReceipts,
  getStudentSchedule,
  getStudentAttendance,
  getStudentCourses,
  getStudentProfile,
  updateStudentProfile,
} from '../api/studentApi';

import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import ReceiptDetailModal from '../blocks/ReceiptDetailModal';
import { formatCurrency, formatDate } from '../utils/formatters';

const DAYS_HEADER = [
  { id: 1, name: 'Lunes' }, { id: 2, name: 'Martes' }, { id: 3, name: 'Miércoles' },
  { id: 4, name: 'Jueves' }, { id: 5, name: 'Viernes' }, { id: 6, name: 'Sábado' }
];

export default function StudentPortalPage() {
  const [activeTab, setActiveTab] = useState('ctaCte'); // 'ctaCte' | 'courses' | 'schedule' | 'attendance' | 'profile'

  // Estados de datos
  const [ctaCteData, setCtaCteData] = useState(null);
  const [receipts, setReceipts] = useState([]);
  const [schedule, setSchedule] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Estado Ficha Alumno
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    dni: '',
    birthDate: '',
    phone: '',
    email: '',
    currentPassword: '',
    newPassword: '',
  });
  const [profileMessage, setProfileMessage] = useState(null);
  const [profileError, setProfileError] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Modal Recibo
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  useEffect(() => {
    loadPortalData();
  }, [activeTab]);

  const loadPortalData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'ctaCte') {
        const [ctaRes, recRes] = await Promise.all([
          getStudentCtaCte().catch(() => null),
          getStudentReceipts().catch(() => []),
        ]);
        setCtaCteData(ctaRes);
        setReceipts(Array.isArray(recRes) ? recRes : []);
      } else if (activeTab === 'courses') {
        const crsRes = await getStudentCourses().catch(() => []);
        setCourses(Array.isArray(crsRes) ? crsRes : []);
      } else if (activeTab === 'schedule') {
        const schedRes = await getStudentSchedule().catch(() => null);
        setSchedule(schedRes);
      } else if (activeTab === 'attendance') {
        const attRes = await getStudentAttendance().catch(() => null);
        setAttendance(attRes);
      } else if (activeTab === 'profile') {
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
            newPassword: '',
          });
        }
      }
    } catch (err) {
      console.error('Error al cargar datos del portal:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);
    setProfileError(null);

    try {
      await updateStudentProfile(profileForm);
      setProfileMessage('¡Ficha personal actualizada correctamente!');
      setProfileForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Error al actualizar la ficha personal.');
    } finally {
      setSavingProfile(false);
    }
  };

  const summary = ctaCteData?.summary || { currentBalance: 0, isUpToDate: true };
  const transactions = ctaCteData?.transactions || [];

  // Columnas Cta Cte
  const transactionColumns = [
    { key: 'createdAt', label: 'Fecha', render: (row) => formatDate(row.createdAt) },
    { key: 'concept', label: 'Concepto' },
    {
      key: 'type',
      label: 'Tipo',
      render: (row) => (
        <Badge variant={row.type === 'DEBIT' ? 'warning' : 'success'}>
          {row.type === 'DEBIT' ? 'Cargo / Cuota' : 'Pago Registrado'}
        </Badge>
      ),
    },
    {
      key: 'amount',
      label: 'Monto',
      render: (row) => (
        <span className={row.type === 'DEBIT' ? 'text-rose-600 font-bold font-mono' : 'text-emerald-600 font-bold font-mono'}>
          {row.type === 'DEBIT' ? '-' : '+'}{formatCurrency(row.amount)}
        </span>
      ),
    },
  ];

  // Columnas Recibos
  const receiptColumns = [
    { key: 'receiptNumber', label: 'Nº Recibo' },
    { key: 'issueDate', label: 'Fecha Emisión', render: (row) => formatDate(row.issueDate) },
    { key: 'totalAmount', label: 'Total Pagado', render: (row) => <strong className="text-emerald-700 font-mono">{formatCurrency(row.totalAmount)}</strong> },
    { key: 'paymentMethod', label: 'Forma de Pago', render: (row) => <Badge variant="info">{row.paymentMethod}</Badge> },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => (
        <Button size="sm" variant="secondary" onClick={() => setSelectedReceipt(row)}>
          👁 Ver / Imprimir
        </Button>
      ),
    },
  ];

  return (
    <div className="student-portal container">
      {/* Encabezado */}
      <div className="page-header">
        <div>
          <h2>Portal de Autogestión del Alumno</h2>
          <p className="subtitle">Consulta de estado de cuenta, recibos, horarios, asistencias y ficha de datos</p>
        </div>
      </div>

      {/* Solapas de Navegación */}
      <div className="student-tabs-bar">
        <button
          className={`student-tab-btn ${activeTab === 'ctaCte' ? 'active' : ''}`}
          onClick={() => setActiveTab('ctaCte')}
        >
          💳 Estado de Cuenta y Recibos
        </button>
        <button
          className={`student-tab-btn ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('courses')}
        >
          📚 Mis Cursos y Comisiones
        </button>
        <button
          className={`student-tab-btn ${activeTab === 'schedule' ? 'active' : ''}`}
          onClick={() => setActiveTab('schedule')}
        >
          🗓 Mi Horario Semanal
        </button>
        <button
          className={`student-tab-btn ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
        >
          📋 Mis Asistencias
        </button>
        <button
          className={`student-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          👤 Mi Ficha Alumno
        </button>
      </div>

      {/* 1. SECCIÓN: ESTADO DE CUENTA Y RECIBOS */}
      {activeTab === 'ctaCte' && (
        <div className="space-y-6">
          <div className="kpi-container">
            <div className="kpi-card-portal">
              <span className="kpi-card-title">Situación Arancelaria</span>
              <div className={`kpi-card-value ${summary.isUpToDate ? 'status-ok' : 'status-due'}`}>
                {summary.isUpToDate ? 'Al Día' : 'Saldo Pendiente'}
              </div>
            </div>

            <div className="kpi-card-portal">
              <span className="kpi-card-title">Saldo Actual Cta Cte</span>
              <div className={`kpi-card-value font-mono ${summary.currentBalance > 0 ? 'status-due' : 'status-ok'}`}>
                {formatCurrency(summary.currentBalance)}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-800 text-sm">Historial de Movimientos de Cuenta</h3>
            <Table columns={transactionColumns} data={transactions} loading={loading} emptyMessage="No hay movimientos registrados en la cuenta corriente." />
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-800 text-sm">Comprobantes y Recibos Emitidos</h3>
            <Table columns={receiptColumns} data={receipts} loading={loading} emptyMessage="No hay recibos de pago emitidos hasta la fecha." />
          </div>
        </div>
      )}

      {/* 2. SECCIÓN: MIS CURSOS Y COMISIONES */}
      {activeTab === 'courses' && (
        <div>
          {courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map((e) => (
                <div key={e.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-sky-700 text-sm">{e.commission?.course?.name}</span>
                      <p className="text-xs text-slate-400 font-mono">{e.commission?.course?.code}</p>
                    </div>
                    <Badge variant="success">Inscripto / Activo</Badge>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
                    <div>📌 <strong>Comisión:</strong> {e.commission?.name}</div>
                    <div>📍 <strong>Aula:</strong> {e.commission?.room?.name || 'Salle General'}</div>
                    <div>👤 <strong>Profesor Titular:</strong> {e.commission?.teacher ? `${e.commission.teacher.lastName}, ${e.commission.teacher.firstName}` : 'Por asignar'}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-slate-500 italic py-8 border rounded-lg bg-slate-50 text-xs">
              No estás inscripto en ninguna comisión en este momento.
            </div>
          )}
        </div>
      )}

      {/* 3. SECCIÓN: HORARIO SEMANAL */}
      {activeTab === 'schedule' && (
        <div className="schedule-grid-container">
          {DAYS_HEADER.map((day) => {
            const dayClasses = schedule?.[day.id] || [];
            return (
              <div key={day.id} className="day-column-card">
                <div className="day-column-header">{day.name}</div>
                <div className="p-1 space-y-2 flex-1">
                  {dayClasses.length === 0 ? (
                    <div className="text-center text-xs text-slate-400 py-8 italic">Sin clases</div>
                  ) : (
                    dayClasses.map((item, idx) => (
                      <div key={idx} className="class-slot-card space-y-1">
                        <span className="text-[10px] font-bold bg-sky-100 text-sky-800 px-1.5 py-0.5 rounded">
                          {item.startTime} - {item.endTime}
                        </span>
                        <div className="font-bold text-slate-800 text-xs mt-1">{item.courseName}</div>
                        <div className="text-[11px] text-slate-600">📍 {item.roomName}</div>
                        <div className="text-[10px] text-slate-400">👤 {item.teacherName}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. SECCIÓN: REGISTRO DE ASISTENCIAS */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          <div className="kpi-container">
            <div className="kpi-card-portal">
              <span className="kpi-card-title">Porcentaje de Presentismo</span>
              <div className="kpi-card-value text-sky-700">{attendance?.summary?.percentage || 100}%</div>
            </div>
            <div className="kpi-card-portal">
              <span className="kpi-card-title">Clases Asistidas</span>
              <div className="kpi-card-value text-emerald-600">{attendance?.summary?.present || 0}</div>
            </div>
            <div className="kpi-card-portal">
              <span className="kpi-card-title">Inasistencias</span>
              <div className="kpi-card-value text-rose-600">{attendance?.summary?.absent || 0}</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <h4 className="font-bold text-sm text-slate-800">Historial Detallado de Clases</h4>
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-900 text-sky-400 font-semibold">
                <tr>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">Curso / Comisión</th>
                  <th className="p-3">Aula</th>
                  <th className="p-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody>
                {(attendance?.records || []).length > 0 ? (
                  attendance.records.map((r) => (
                    <tr key={r.id} className="border-b hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold">{new Date(r.date).toISOString().split('T')[0]}</td>
                      <td className="p-3 font-medium text-slate-800">{r.commission?.course?.name} ({r.commission?.name})</td>
                      <td className="p-3 text-slate-600">📍 {r.commission?.room?.name || 'Salle General'}</td>
                      <td className="p-3 text-center">
                        <Badge variant={r.status === 'PRESENT' ? 'success' : r.status === 'ABSENT' ? 'danger' : 'warning'}>
                          {r.status === 'PRESENT' ? 'Presente' : r.status === 'ABSENT' ? 'Ausente' : 'Justificado'}
                        </Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="p-4 text-center text-slate-400 italic">
                      Aún no se registran clases tomadas para este alumno.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. SECCIÓN: MI FICHA ALUMNO */}
      {activeTab === 'profile' && (
        <div className="profile-card space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="font-bold text-slate-900 text-base">Mi Ficha Alumno</h3>
            <p className="text-xs text-slate-500">
              Podés actualizar tus datos personales de contacto e información de cuenta.
            </p>
          </div>

          {profileMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs rounded font-bold">
              {profileMessage}
            </div>
          )}

          {profileError && (
            <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs rounded font-bold">
              {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
            <div className="profile-form-grid">
              <Input
                label="Nombre"
                value={profileForm.firstName}
                onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                required
              />
              <Input
                label="Apellido"
                value={profileForm.lastName}
                onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                required
              />
              <Input
                label="DNI / Documento"
                value={profileForm.dni}
                onChange={(e) => setProfileForm({ ...profileForm, dni: e.target.value })}
              />
              <Input
                label="Fecha de Nacimiento"
                type="date"
                value={profileForm.birthDate}
                onChange={(e) => setProfileForm({ ...profileForm, birthDate: e.target.value })}
              />
              <Input
                label="Celular / Teléfono"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
              <Input
                label="Correo Electrónico"
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                required
              />
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wide">
                🔒 Cambiar Contraseña (Opcional)
              </h4>
              <div className="profile-form-grid">
                <Input
                  label="Contraseña Actual"
                  type="password"
                  placeholder="Obligatoria si deseas cambiarla"
                  value={profileForm.currentPassword}
                  onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                />
                <Input
                  label="Nueva Contraseña"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={profileForm.newPassword}
                  onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" disabled={savingProfile}>
                {savingProfile ? 'Guardando...' : '💾 Guardar Cambios de Mi Ficha'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Desglose Recibo */}
      <ReceiptDetailModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        receipt={selectedReceipt}
      />
    </div>
  );
}