import React, { useState, useEffect, useMemo } from 'react';
import '../styles/TeacherDashboard.css';
import { useAuth } from '../hooks/useAuth';
import {
  getTeacherProfile,
  updateTeacherProfile,
  getAttendanceSheet,
  saveAttendanceSheet,
  getAttendanceHistory,
  getWorkedHoursDetail,
  getMyPayrolls,
  createSubstitution,
} from '../api/teacherApi';
import { getCommissions } from '../api/academicApi';
import { getUsers } from '../api/userApi';

import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import SubstitutionModal from '../blocks/SubstitutionModal';
import AttendanceModal from '../blocks/AttendanceModal';
import PayrollDetailModal from '../blocks/PayrollDetailModal';
import WorkHoursSummaryModal from '../blocks/WorkHoursSummaryModal';

const DAYS_MAP = { 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado', 7: 'Domingo' };
const MONTHS_LIST = [
  { id: 1, name: 'Enero' }, { id: 2, name: 'Febrero' }, { id: 3, name: 'Marzo' },
  { id: 4, name: 'Abril' }, { id: 5, name: 'Mayo' }, { id: 6, name: 'Junio' },
  { id: 7, name: 'Julio' }, { id: 8, name: 'Agosto' }, { id: 9, name: 'Septiembre' },
  { id: 10, name: 'Octubre' }, { id: 11, name: 'Noviembre' }, { id: 12, name: 'Diciembre' }
];

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes('ADMIN');

  const [activeTab, setActiveTab] = useState('schedule');

  // Datos Base
  const [commissions, setCommissions] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Ficha Docente
  const [profileForm, setProfileForm] = useState({
    firstName: '', lastName: '', dni: '', phone: '', email: '', password: ''
  });
  const [profileMsg, setProfileMsg] = useState('');

  // Asistencia Base
  const [selectedCommissionId, setSelectedCommissionId] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceStudents, setAttendanceStudents] = useState([]);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [attendanceSubTab, setAttendanceSubTab] = useState('sheet'); // 'sheet' | 'history'
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [attendanceSaveMsg, setAttendanceSaveMsg] = useState(null);

  // Buscador y Paginador para Sub-pestaña "Planilla del Día"
  const [sheetSearchTerm, setSheetSearchTerm] = useState('');
  const [sheetPage, setSheetPage] = useState(1);
  const sheetItemsPerPage = 8;

  // Buscador, Corte por Fechas y Paginador para Sub-pestaña "Historial de Fechas"
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [historyStartDate, setHistoryStartDate] = useState('');
  const [historyEndDate, setHistoryEndDate] = useState('');
  const [historyPage, setHistoryPage] = useState(1);
  const historyItemsPerPage = 8;

  // Modal Asistencia
  const [attModalState, setAttModalState] = useState({ isOpen: false, mode: 'VIEW', date: '', students: [] });

  // Horas Trabajadas
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [cutoffFilter, setCutoffFilter] = useState('');
  const [workedHours, setWorkedHours] = useState(null);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);

  // Liquidaciones
  const [payrolls, setPayrolls] = useState([]);
  const [selectedPayroll, setSelectedPayroll] = useState(null);

  // Modal Suplencias
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, [user?.id]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [commsRes, profRes, teachersRes] = await Promise.all([
        getCommissions().catch(() => []),
        getTeacherProfile().catch(() => null),
        getUsers({ role: 'PROFESOR', limit: 100 }).catch(() => ({ data: [] })),
      ]);

      const commsList = Array.isArray(commsRes) ? commsRes : commsRes?.data || [];
      setCommissions(commsList);
      if (commsList.length > 0) setSelectedCommissionId(String(commsList[0].id));

      if (profRes) {
        setProfileForm({
          firstName: profRes.firstName || '',
          lastName: profRes.lastName || '',
          dni: profRes.dni || '',
          phone: profRes.phone || '',
          email: profRes.email || '',
          password: '',
        });
      }

      const teacherList = teachersRes?.data || [];
      setTeachers(teacherList);

      if (isAdmin && teacherList.length > 0) {
        setSelectedTeacherId(String(teacherList[0].id));
      } else if (user?.id) {
        setSelectedTeacherId(String(user.id));
      }
    } catch (err) {
      console.error('Error al cargar datos del docente:', err);
    } finally {
      setLoading(false);
    }
  };

  // Cargar Asistencias
  const fetchAttendance = async () => {
    if (!selectedCommissionId) return;
    try {
      const sheet = await getAttendanceSheet(selectedCommissionId, attendanceDate);
      setAttendanceStudents(Array.isArray(sheet) ? sheet : []);

      const history = await getAttendanceHistory(selectedCommissionId);
      setAttendanceHistory(Array.isArray(history) ? history : []);
    } catch (err) {
      console.error('Error al cargar asistencia:', err);
    }
  };

  useEffect(() => {
    if (activeTab === 'attendance' && selectedCommissionId) {
      fetchAttendance();
    }
  }, [activeTab, selectedCommissionId, attendanceDate]);

  // Cargar Horas
  useEffect(() => {
    const targetTeacherId = selectedTeacherId || user?.id;
    if (activeTab === 'hours' && targetTeacherId) {
      getWorkedHoursDetail(selectedMonth, selectedYear, targetTeacherId)
        .then(setWorkedHours)
        .catch(console.error);
    }
  }, [activeTab, selectedMonth, selectedYear, selectedTeacherId, user?.id]);

  // Cargar Liquidaciones
  useEffect(() => {
    if (activeTab === 'payrolls') {
      getMyPayrolls()
        .then((res) => {
          const list = Array.isArray(res) ? res : res?.data || [];
          setPayrolls(list);
        })
        .catch(console.error);
    }
  }, [activeTab]);

  // 1. Filtrado y Paginación - Planilla del Día
  const filteredSheetStudents = useMemo(() => {
    if (!sheetSearchTerm.trim()) return attendanceStudents;
    const term = sheetSearchTerm.toLowerCase();
    return attendanceStudents.filter((item) => {
      const fullName = `${item.student?.lastName || ''} ${item.student?.firstName || ''}`.toLowerCase();
      const dni = (item.student?.dni || '').toLowerCase();
      return fullName.includes(term) || dni.includes(term);
    });
  }, [attendanceStudents, sheetSearchTerm]);

  const sheetTotalPages = Math.ceil(filteredSheetStudents.length / sheetItemsPerPage) || 1;
  const paginatedSheetStudents = useMemo(() => {
    const start = (sheetPage - 1) * sheetItemsPerPage;
    return filteredSheetStudents.slice(start, start + sheetItemsPerPage);
  }, [filteredSheetStudents, sheetPage, sheetItemsPerPage]);

  // 2. Filtrado, Rango de Fechas y Paginación - Historial de Fechas
  const filteredHistory = useMemo(() => {
    return attendanceHistory.filter((row) => {
      if (historyStartDate && row.date < historyStartDate) return false;
      if (historyEndDate && row.date > historyEndDate) return false;
      if (historySearchTerm.trim() && !row.date.toLowerCase().includes(historySearchTerm.toLowerCase())) return false;
      return true;
    });
  }, [attendanceHistory, historySearchTerm, historyStartDate, historyEndDate]);

  const historyTotalPages = Math.ceil(filteredHistory.length / historyItemsPerPage) || 1;
  const paginatedHistory = useMemo(() => {
    const start = (historyPage - 1) * historyItemsPerPage;
    return filteredHistory.slice(start, start + historyItemsPerPage);
  }, [filteredHistory, historyPage, historyItemsPerPage]);

  const handleSaveAttendanceSheet = async () => {
    if (!selectedCommissionId || !attendanceDate) return;
    setSavingAttendance(true);
    setAttendanceSaveMsg(null);

    try {
      await saveAttendanceSheet({
        commissionId: selectedCommissionId,
        date: attendanceDate,
        records: attendanceStudents.map((s) => ({
          studentId: s.student.id,
          status: s.attendance.status,
          notes: s.attendance.notes || '',
        })),
      });

      setAttendanceSaveMsg(`✅ Asistencia guardada correctamente para la fecha ${attendanceDate}.`);
      fetchAttendance();
      setTimeout(() => setAttendanceSaveMsg(null), 4000);
    } catch (err) {
      alert('Error al guardar la planilla de asistencia.');
    } finally {
      setSavingAttendance(false);
    }
  };

  const handleOpenHistoryModal = async (dateStr, mode = 'VIEW') => {
    try {
      const sheet = await getAttendanceSheet(selectedCommissionId, dateStr);
      setAttModalState({
        isOpen: true,
        mode,
        date: dateStr,
        students: Array.isArray(sheet) ? sheet : [],
      });
    } catch (err) {
      alert('Error al cargar el detalle de la fecha seleccionada.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateTeacherProfile(profileForm);
      setProfileMsg('Ficha docente actualizada correctamente');
      setTimeout(() => setProfileMsg(''), 3000);
    } catch (err) {
      setProfileMsg('Error al actualizar la ficha');
    }
  };

  const renderStatusBadge = (status) => {
    if (status === 'PAID') return <Badge variant="success">💵 PAGADA</Badge>;
    if (status === 'APPROVED') return <Badge variant="info">✔️ APROBADA</Badge>;
    return <Badge variant="warning">📝 BORRADOR</Badge>;
  };

  const selectedCommObj = commissions.find((c) => Number(c.id) === Number(selectedCommissionId));

  return (
    <div className="teacher-dashboard container">
      {/* Encabezado */}
      <div className="page-header">
        <div>
          <h2>Panel del Docente</h2>
          <p className="subtitle">Gestión académica de comisiones, toma de asistencias, reemplazos y consulta de haberes</p>
        </div>
        <Button variant="secondary" onClick={() => setIsSubModalOpen(true)}>
          + Registrar Suplencia
        </Button>
      </div>

      {/* Solapas Principales */}
      <div className="teacher-tabs-bar">
        <button
          className={`teacher-tab-btn ${activeTab === 'schedule' ? 'active' : ''}`}
          onClick={() => setActiveTab('schedule')}
        >
          📅 Mis Horarios y Aulas
        </button>
        <button
          className={`teacher-tab-btn ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
        >
          📋 Toma de Asistencia
        </button>
        <button
          className={`teacher-tab-btn ${activeTab === 'hours' ? 'active' : ''}`}
          onClick={() => setActiveTab('hours')}
        >
          ⏱ Días y Horas Trabajadas
        </button>
        <button
          className={`teacher-tab-btn ${activeTab === 'payrolls' ? 'active' : ''}`}
          onClick={() => setActiveTab('payrolls')}
        >
          💵 Mis Liquidaciones
        </button>
        <button
          className={`teacher-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          👤 Mi Ficha Docente
        </button>
      </div>

      {/* 1. SECCIÓN: MIS HORARIOS Y AULAS */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {commissions.map((c) => (
            <div key={c.id} className="teacher-card space-y-3">
              <div className="flex justify-between items-start">
                <span className="font-bold text-sky-700 text-sm">{c.course?.name}</span>
                <span className="px-2 py-0.5 text-xs bg-slate-100 text-slate-700 rounded font-mono font-bold">{c.name}</span>
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <div>📍 <strong>Aula:</strong> {c.room?.name || 'Por asignar'}</div>
                <div>🗓 <strong>Horario:</strong> {DAYS_MAP[c.dayOfWeek]} ({c.startTime} - {c.endTime} hs)</div>
                <div>👥 <strong>Cupo:</strong> {c.quota} alumnos</div>
              </div>
              <div className="pt-2 border-t flex justify-end">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setSelectedCommissionId(String(c.id));
                    setActiveTab('attendance');
                  }}
                >
                  Tomar Asistencia
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. SECCIÓN: TOMA DE ASISTENCIA */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          {/* Sub-solapas Unificadas */}
          <div className="finance-tabs-bar subtabs">
            <button
              className={`finance-tab-btn ${attendanceSubTab === 'sheet' ? 'active' : ''}`}
              onClick={() => setAttendanceSubTab('sheet')}
            >
              Planilla del Día
            </button>
            <button
              className={`finance-tab-btn ${attendanceSubTab === 'history' ? 'active' : ''}`}
              onClick={() => setAttendanceSubTab('history')}
            >
              Historial de Fechas ({attendanceHistory.length})
            </button>
          </div>

          {/* Notificación de Asistencia Guardada */}
          {attendanceSaveMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs rounded font-bold flex justify-between items-center">
              <span>{attendanceSaveMsg}</span>
              <button onClick={() => setAttendanceSaveMsg(null)} className="text-emerald-900 font-bold">✕</button>
            </div>
          )}

          {/* SUB-PESTAÑA 1: PLANILLA DEL DÍA */}
          {attendanceSubTab === 'sheet' && (
            <div className="space-y-3">
              <div className="filter-bar">
                <div className="flex gap-4 items-center flex-wrap">
                  <div className="filter-group">
                    <span>Comisión:</span>
                    <select
                      value={selectedCommissionId}
                      onChange={(e) => {
                        setSelectedCommissionId(e.target.value);
                        setSheetPage(1);
                      }}
                      className="filter-select font-bold text-sky-800"
                    >
                      {commissions.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.course?.name} ({c.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="filter-group">
                    <span>Fecha:</span>
                    <input
                      type="date"
                      value={attendanceDate}
                      onChange={(e) => setAttendanceDate(e.target.value)}
                      className="filter-input font-mono"
                    />
                  </div>

                  <div className="filter-group">
                    <span>Buscar:</span>
                    <input
                      type="text"
                      placeholder="Alumno o DNI..."
                      value={sheetSearchTerm}
                      onChange={(e) => {
                        setSheetSearchTerm(e.target.value);
                        setSheetPage(1);
                      }}
                      className="filter-input"
                    />
                  </div>
                </div>
              </div>

              <div className="teacher-card p-0 overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900 text-sky-400 font-semibold">
                    <tr>
                      <th className="p-3">DNI</th>
                      <th className="p-3">Alumno</th>
                      <th className="p-3 text-center">Estado de Asistencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedSheetStudents.length > 0 ? (
                      paginatedSheetStudents.map((item) => (
                        <tr key={item.student.id} className="border-b hover:bg-slate-50">
                          <td className="p-3 font-mono">{item.student.dni}</td>
                          <td className="p-3 font-medium text-slate-800">{item.student.lastName}, {item.student.firstName}</td>
                          <td className="p-3 text-center">
                            <div className="attendance-actions-cell">
                              <button
                                type="button"
                                className={`att-btn ${item.attendance.status === 'PRESENT' ? 'active-present' : ''}`}
                                onClick={() => {
                                  setAttendanceStudents((prev) =>
                                    prev.map((s) => s.student.id === item.student.id ? { ...s, attendance: { ...s.attendance, status: 'PRESENT' } } : s)
                                  );
                                }}
                              >
                                Presente
                              </button>
                              <button
                                type="button"
                                className={`att-btn ${item.attendance.status === 'ABSENT' ? 'active-absent' : ''}`}
                                onClick={() => {
                                  setAttendanceStudents((prev) =>
                                    prev.map((s) => s.student.id === item.student.id ? { ...s, attendance: { ...s.attendance, status: 'ABSENT' } } : s)
                                  );
                                }}
                              >
                                Ausente
                              </button>
                              <button
                                type="button"
                                className={`att-btn ${item.attendance.status === 'JUSTIFIED' ? 'active-justified' : ''}`}
                                onClick={() => {
                                  setAttendanceStudents((prev) =>
                                    prev.map((s) => s.student.id === item.student.id ? { ...s, attendance: { ...s.attendance, status: 'JUSTIFIED' } } : s)
                                  );
                                }}
                              >
                                Justificado
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="p-4 text-center text-slate-400 italic">
                          No se encontraron alumnos para los criterios seleccionados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* Paginación de Planilla del Día */}
                <div className="p-3 bg-slate-50 border-t flex justify-between items-center text-xs">
                  <span className="text-slate-600 font-mono">
                    Mostrando {paginatedSheetStudents.length} de {filteredSheetStudents.length} alumnos
                  </span>
                  <div className="flex gap-1 items-center">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={sheetPage === 1}
                      onClick={() => setSheetPage((p) => Math.max(1, p - 1))}
                    >
                      ◀ Ant
                    </Button>
                    <span className="font-bold px-2">{sheetPage} / {sheetTotalPages}</span>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={sheetPage === sheetTotalPages}
                      onClick={() => setSheetPage((p) => Math.min(sheetTotalPages, p + 1))}
                    >
                      Sig ▶
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-white border-t flex justify-end">
                  <Button variant="primary" onClick={handleSaveAttendanceSheet} disabled={savingAttendance || attendanceStudents.length === 0}>
                    {savingAttendance ? 'Guardando...' : '💾 Guardar Planilla de Asistencia'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* SUB-PESTAÑA 2: HISTORIAL DE FECHAS */}
          {attendanceSubTab === 'history' && (
            <div className="space-y-3">
              <div className="filter-bar">
                <div className="flex gap-4 items-center flex-wrap">
                  <div className="filter-group">
                    <span>Comisión:</span>
                    <select
                      value={selectedCommissionId}
                      onChange={(e) => {
                        setSelectedCommissionId(e.target.value);
                        setHistoryPage(1);
                      }}
                      className="filter-select font-bold text-sky-800"
                    >
                      {commissions.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.course?.name} ({c.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="filter-group">
                    <span>Corte Fecha Desde:</span>
                    <input
                      type="date"
                      value={historyStartDate}
                      onChange={(e) => {
                        setHistoryStartDate(e.target.value);
                        setHistoryPage(1);
                      }}
                      className="filter-input font-mono"
                    />
                  </div>

                  <div className="filter-group">
                    <span>Hasta:</span>
                    <input
                      type="date"
                      value={historyEndDate}
                      onChange={(e) => {
                        setHistoryEndDate(e.target.value);
                        setHistoryPage(1);
                      }}
                      className="filter-input font-mono"
                    />
                  </div>

                  <div className="filter-group">
                    <span>Buscar Fecha:</span>
                    <input
                      type="text"
                      placeholder="Ej: 2026-03..."
                      value={historySearchTerm}
                      onChange={(e) => {
                        setHistorySearchTerm(e.target.value);
                        setHistoryPage(1);
                      }}
                      className="filter-input"
                    />
                  </div>
                </div>
              </div>

              <div className="teacher-card p-0 overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900 text-sky-400 font-semibold">
                    <tr>
                      <th className="p-3">Fecha de Clase</th>
                      <th className="p-3 text-center">Presentes</th>
                      <th className="p-3 text-center">Ausentes</th>
                      <th className="p-3 text-center">Justificados</th>
                      <th className="p-3 text-center">Total Alumnos</th>
                      <th className="p-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedHistory.length > 0 ? (
                      paginatedHistory.map((row) => (
                        <tr key={row.date} className="border-b hover:bg-slate-50">
                          <td className="p-3 font-mono font-bold text-slate-800">{row.date}</td>
                          <td className="p-3 text-center font-bold text-emerald-600">{row.present}</td>
                          <td className="p-3 text-center font-bold text-rose-600">{row.absent}</td>
                          <td className="p-3 text-center font-bold text-amber-600">{row.justified}</td>
                          <td className="p-3 text-center font-bold font-mono">{row.total}</td>
                          <td className="p-3 text-right space-x-1">
                            <Button size="sm" variant="secondary" onClick={() => handleOpenHistoryModal(row.date, 'VIEW')}>
                              👁 Ver
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleOpenHistoryModal(row.date, 'EDIT')}>
                              ✏️ Editar
                            </Button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="p-6 text-center text-slate-400 italic">
                          No se encontraron registros de asistencias para los filtros aplicados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* Paginación de Historial de Fechas */}
                <div className="p-3 bg-slate-50 border-t flex justify-between items-center text-xs">
                  <span className="text-slate-600 font-mono">
                    Mostrando {paginatedHistory.length} de {filteredHistory.length} fechas registradas
                  </span>
                  <div className="flex gap-1 items-center">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={historyPage === 1}
                      onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                    >
                      ◀ Ant
                    </Button>
                    <span className="font-bold px-2">{historyPage} / {historyTotalPages}</span>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={historyPage === historyTotalPages}
                      onClick={() => setHistoryPage((p) => Math.min(historyTotalPages, p + 1))}
                    >
                      Sig ▶
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. SECCIÓN: DÍAS Y HORAS TRABAJADAS */}
      {activeTab === 'hours' && (
        <div className="space-y-4">
          <div className="filter-bar">
            <div className="flex gap-4 items-center flex-wrap">
              {isAdmin && teachers.length > 0 && (
                <div className="filter-group">
                  <span>Docente:</span>
                  <select
                    value={selectedTeacherId}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    className="filter-select font-bold text-sky-800"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.lastName}, {t.firstName} (DNI: {t.dni || 'S/D'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="filter-group">
                <span>Período:</span>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="filter-select"
                >
                  {MONTHS_LIST.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="filter-select"
                >
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                </select>
              </div>

              <div className="filter-group">
                <span>Buscar:</span>
                <input
                  type="text"
                  placeholder="Ej: Curso o suplencia..."
                  value={cutoffFilter}
                  onChange={(e) => setCutoffFilter(e.target.value)}
                  className="filter-input"
                />
              </div>
            </div>

            <Button variant="secondary" onClick={() => setIsSummaryModalOpen(true)}>
              📊 Ver Resumen de Carga Horaria
            </Button>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">Horas Neto Liquidadas</span>
              <span className="kpi-value">{workedHours?.netHours || 0} hs</span>
            </div>

            <div className="kpi-card">
              <span className="kpi-label">
                Valor Hora {workedHours?.rateSource === 'EFFECTIVE' ? 'Efectivo' : 'Estimado'}
              </span>
              <span className="kpi-value font-mono">
                ${workedHours?.hourlyRate ? workedHours.hourlyRate.toLocaleString('es-AR') : '0'}
              </span>
            </div>

            <div className="kpi-card">
              <span className="kpi-label">Estimación Sueldo Total</span>
              <span className="kpi-value accent font-mono">
                ${(workedHours?.estimatedTotalAmount || 0).toLocaleString('es-AR')}
              </span>
            </div>
          </div>

          <div className="teacher-card space-y-3">
            <h4 className="font-bold text-sm text-slate-800">
              Detalle Diario del Mes ({workedHours?.period || `${String(selectedMonth).padStart(2, '0')}/${selectedYear}`})
            </h4>
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 font-semibold text-slate-700">
                <tr>
                  <th className="p-2.5 border-b">Fecha</th>
                  <th className="p-2.5 border-b">Calidad</th>
                  <th className="p-2.5 border-b">Comisión / Curso</th>
                  <th className="p-2.5 border-b">Aula / Sede</th>
                  <th className="p-2.5 border-b">Horas</th>
                  <th className="p-2.5 border-b">Monto Estimado</th>
                  <th className="p-2.5 border-b">Observaciones</th>
                </tr>
              </thead>
              <tbody>
                {workedHours?.detail && workedHours.detail.length > 0 ? (
                  workedHours.detail
                    .filter((row) => {
                      if (!cutoffFilter) return true;
                      const term = cutoffFilter.toLowerCase();
                      return (
                        (row.courseName || '').toLowerCase().includes(term) ||
                        (row.commissionName || '').toLowerCase().includes(term) ||
                        (row.role || '').toLowerCase().includes(term)
                      );
                    })
                    .map((row) => (
                      <tr key={row.id} className="border-b hover:bg-slate-50">
                        <td className="p-2.5 font-mono font-bold">{row.date}</td>
                        <td className="p-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            row.role === 'TITULAR' ? 'bg-sky-100 text-sky-800' :
                            row.role === 'SUPLENTE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {row.role}
                          </span>
                        </td>
                        <td className="p-2.5 font-medium">{row.courseName || 'Curso'} ({row.commissionName || 'Comisión'})</td>
                        <td className="p-2.5 text-slate-600">{row.roomName || '-'}</td>
                        <td className="p-2.5 font-bold font-mono">{row.hours} hs</td>
                        <td className="p-2.5 font-bold text-emerald-700 font-mono">${row.estimatedAmount}</td>
                        <td className="p-2.5 text-slate-500">{row.notes || '-'}</td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td colSpan="7" className="p-4 text-center text-slate-400 italic">
                      No se encontraron registros de días trabajados para este período.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. SECCIÓN: MIS LIQUIDACIONES */}
      {activeTab === 'payrolls' && (
        <div className="teacher-card space-y-3">
          <h4 className="font-bold text-sm text-slate-800">Historial de Recibos y Liquidaciones</h4>
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-900 text-sky-400 font-semibold">
              <tr>
                <th className="p-3">Período</th>
                <th className="p-3">Modalidad</th>
                <th className="p-3">Horas Liquidadas</th>
                <th className="p-3">Monto Neto</th>
                <th className="p-3">Estado</th>
                <th className="p-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {payrolls.map((p) => (
                <tr key={p.id} className="border-b hover:bg-slate-50">
                  <td className="p-3 font-bold">{String(p.periodMonth).padStart(2, '0')}/{p.periodYear}</td>
                  <td className="p-3">{p.type === 'REGULAR' ? 'Ordinaria' : 'Receso'}</td>
                  <td className="p-3 font-mono">{p.totalHours} hs</td>
                  <td className="p-3 font-bold text-emerald-700 font-mono">${p.netAmount}</td>
                  <td className="p-3">{renderStatusBadge(p.status)}</td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant="secondary" onClick={() => setSelectedPayroll(p)}>
                      👁 Ver Recibo
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. SECCIÓN: MI FICHA DOCENTE */}
      {activeTab === 'profile' && (
        <div className="teacher-card max-w-3xl space-y-4">
          <h4 className="font-bold text-slate-800 text-base border-b pb-2">Ficha Personal del Docente</h4>

          {profileMsg && <div className="p-3 bg-sky-50 text-sky-800 text-xs rounded border">{profileMsg}</div>}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="profile-grid-form">
              <div>
                <label className="profile-field-label">Nombre</label>
                <input
                  type="text"
                  value={profileForm.firstName}
                  onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                  className="filter-input w-full"
                  required
                />
              </div>

              <div>
                <label className="profile-field-label">Apellido</label>
                <input
                  type="text"
                  value={profileForm.lastName}
                  onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                  className="filter-input w-full"
                  required
                />
              </div>

              <div>
                <label className="profile-field-label">DNI / Documento</label>
                <input
                  type="text"
                  value={profileForm.dni}
                  onChange={(e) => setProfileForm({ ...profileForm, dni: e.target.value })}
                  className="filter-input w-full"
                  required
                />
              </div>

              <div>
                <label className="profile-field-label">Teléfono</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="filter-input w-full"
                />
              </div>

              <div className="col-span-2">
                <label className="profile-field-label">Email de Contacto</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="filter-input w-full"
                  required
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" variant="primary">💾 Guardar Cambios en Ficha</Button>
            </div>
          </form>
        </div>
      )}

      {/* MODALES EMERGENTES */}
      <WorkHoursSummaryModal
        isOpen={isSummaryModalOpen}
        onClose={() => setIsSummaryModalOpen(false)}
        workedHours={workedHours}
      />

      <AttendanceModal
        isOpen={attModalState.isOpen}
        onClose={() => setAttModalState({ ...attModalState, isOpen: false })}
        mode={attModalState.mode}
        date={attModalState.date}
        commissionName={selectedCommObj?.name || 'Comisión'}
        initialStudents={attModalState.students}
        onSave={async (savedDate, updatedStudents) => {
          await saveAttendanceSheet({
            commissionId: selectedCommissionId,
            date: savedDate,
            records: updatedStudents.map((s) => ({
              studentId: s.student.id,
              status: s.attendance.status,
              notes: s.attendance.notes || '',
            })),
          });
          fetchAttendance(); // Recargar datos
        }}
      />

      <PayrollDetailModal
        isOpen={!!selectedPayroll}
        onClose={() => setSelectedPayroll(null)}
        payroll={selectedPayroll}
      />

      <SubstitutionModal
        isOpen={isSubModalOpen}
        onClose={() => setIsSubModalOpen(false)}
        onSubmit={async (formData) => {
          await createSubstitution(formData);
          setIsSubModalOpen(false);
          alert('Suplencia registrada correctamente');
        }}
        commissions={commissions}
        teachers={teachers}
      />
    </div>
  );
}