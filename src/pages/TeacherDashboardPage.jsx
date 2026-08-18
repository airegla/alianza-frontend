/**
 * Nombre: TeacherDashboardPage.jsx
 * Ruta relativa: frontend/src/pages/TeacherDashboardPage.jsx
 * Descripción: Panel del docente adaptado a turnos trabajados netos, valor hora estimado
 *              ponderado por cumplimiento e integración de Ficha en Modal.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getTeacherProfile, updateTeacherProfile, getAttendanceSheet, saveAttendanceSheet, getAttendanceHistory, getWorkedHoursDetail, getMyPayrolls, createSubstitution } from '../api/teacherApi';
import { getCommissions } from '../api/academicApi';
import { getUsers } from '../api/userApi';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { TwoCol, ThreeCol, OneLine, FormSection } from '../ui/FormLayout';
import SubstitutionModal from '../blocks/SubstitutionModal';
import AttendanceModal from '../blocks/AttendanceModal';
import PayrollDetailModal from '../blocks/PayrollDetailModal';
import WorkHoursSummaryModal from '../blocks/WorkHoursSummaryModal';
import { formatCurrency } from '../utils/formatters';

const DAYS_MAP = { 1:'Lunes',2:'Martes',3:'Miércoles',4:'Jueves',5:'Viernes',6:'Sábado',7:'Domingo' };
const MONTHS_LIST = [{id:1,name:'Enero'},{id:2,name:'Febrero'},{id:3,name:'Marzo'},{id:4,name:'Abril'},{id:5,name:'Mayo'},{id:6,name:'Junio'},{id:7,name:'Julio'},{id:8,name:'Agosto'},{id:9,name:'Septiembre'},{id:10,name:'Octubre'},{id:11,name:'Noviembre'},{id:12,name:'Diciembre'}];

export default function TeacherDashboardPage() {
  const { user } = useAuth(); const isAdmin = user?.roles?.includes('ADMIN');
  const [activeTab, setActiveTab] = useState('schedule');
  const [commissions, setCommissions] = useState([]); 
  const [teachers, setTeachers] = useState([]); 
  const [loading, setLoading] = useState(false);

  // Ficha Docente en Modal
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ firstName:'', lastName:'', dni:'', phone:'', email:'', password:'' }); 
  const [profileMsg, setProfileMsg] = useState('');

  const [selectedCommissionId, setSelectedCommissionId] = useState(''); 
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]); 
  const [attendanceStudents, setAttendanceStudents] = useState([]); 
  const [attendanceHistory, setAttendanceHistory] = useState([]); 
  const [attendanceSubTab, setAttendanceSubTab] = useState('sheet'); 
  const [savingAttendance, setSavingAttendance] = useState(false); 
  const [attendanceSaveMsg, setAttendanceSaveMsg] = useState(null);

  const [sheetSearchTerm, setSheetSearchTerm] = useState(''); 
  const [sheetPage, setSheetPage] = useState(1); 
  const sheetItemsPerPage = 8;

  const [historySearchTerm, setHistorySearchTerm] = useState(''); 
  const [historyStartDate, setHistoryStartDate] = useState(''); 
  const [historyEndDate, setHistoryEndDate] = useState(''); 
  const [historyPage, setHistoryPage] = useState(1); 
  const historyItemsPerPage = 8;

  const [attModalState, setAttModalState] = useState({ isOpen:false, mode:'VIEW', date:'', students:[] });
  const [selectedTeacherId, setSelectedTeacherId] = useState(''); 
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()+1); 
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear()); 
  const [cutoffFilter, setCutoffFilter] = useState(''); 
  const [workedHours, setWorkedHours] = useState(null); 
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);

  const [payrolls, setPayrolls] = useState([]); 
  const [selectedPayroll, setSelectedPayroll] = useState(null); 
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);

  useEffect(() => { fetchInitialData(); }, [user?.id]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [commsRes, profRes, teachersRes] = await Promise.all([
        getCommissions().catch(() => []), 
        getTeacherProfile().catch(() => null), 
        getUsers({ role:'PROFESOR', limit:100 }).catch(() => ({ data:[] }))
      ]);
      const commsList = Array.isArray(commsRes) ? commsRes : commsRes?.data || []; 
      setCommissions(commsList); 
      if (commsList.length > 0) setSelectedCommissionId(String(commsList[0].id));
      if (profRes) setProfileForm({ firstName:profRes.firstName||'', lastName:profRes.lastName||'', dni:profRes.dni||'', phone:profRes.phone||'', email:profRes.email||'', password:'' });
      const teacherList = teachersRes?.data || []; 
      setTeachers(teacherList); 
      if (isAdmin && teacherList.length > 0) setSelectedTeacherId(String(teacherList[0].id)); 
      else if (user?.id) setSelectedTeacherId(String(user.id));
    } finally { setLoading(false); }
  };

  const fetchAttendance = async () => {
    if (!selectedCommissionId) return; 
    try { 
      const sheet = await getAttendanceSheet(selectedCommissionId, attendanceDate); 
      setAttendanceStudents(Array.isArray(sheet) ? sheet : []); 
      const history = await getAttendanceHistory(selectedCommissionId); 
      setAttendanceHistory(Array.isArray(history) ? history : []); 
    } catch {}
  };

  useEffect(() => { if (activeTab === 'attendance' && selectedCommissionId) fetchAttendance(); }, [activeTab, selectedCommissionId, attendanceDate]);
  useEffect(() => { 
    const target = selectedTeacherId || user?.id; 
    if (activeTab === 'hours' && target) {
      getWorkedHoursDetail(selectedMonth, selectedYear, target).then(setWorkedHours).catch(() => {}); 
    }
  }, [activeTab, selectedMonth, selectedYear, selectedTeacherId, user?.id]);

  useEffect(() => { 
    if (activeTab === 'payrolls') { 
      getMyPayrolls().then((res) => { 
        const list = Array.isArray(res) ? res : res?.data || []; 
        setPayrolls(list); 
      }).catch(() => {}); 
    } 
  }, [activeTab]);

  const filteredSheetStudents = useMemo(() => { 
    if (!sheetSearchTerm.trim()) return attendanceStudents; 
    const term = sheetSearchTerm.toLowerCase(); 
    return attendanceStudents.filter((item) => { 
      const fullName = `${item.student?.lastName||''} ${item.student?.firstName||''}`.toLowerCase(); 
      const dni = (item.student?.dni||'').toLowerCase(); 
      return fullName.includes(term) || dni.includes(term); 
    }); 
  }, [attendanceStudents, sheetSearchTerm]);

  const sheetTotalPages = Math.ceil(filteredSheetStudents.length / sheetItemsPerPage) || 1; 
  const paginatedSheetStudents = useMemo(() => { 
    const start = (sheetPage - 1) * sheetItemsPerPage; 
    return filteredSheetStudents.slice(start, start + sheetItemsPerPage); 
  }, [filteredSheetStudents, sheetPage]);

  const filteredHistory = useMemo(() => attendanceHistory.filter((row) => { 
    if (historyStartDate && row.date < historyStartDate) return false; 
    if (historyEndDate && row.date > historyEndDate) return false; 
    if (historySearchTerm.trim() && !row.date.toLowerCase().includes(historySearchTerm.toLowerCase())) return false; 
    return true; 
  }), [attendanceHistory, historySearchTerm, historyStartDate, historyEndDate]);

  const historyTotalPages = Math.ceil(filteredHistory.length / historyItemsPerPage) || 1; 
  const paginatedHistory = useMemo(() => { 
    const start = (historyPage - 1) * historyItemsPerPage; 
    return filteredHistory.slice(start, start + historyItemsPerPage); 
  }, [filteredHistory, historyPage]);

  const handleSaveAttendanceSheet = async () => {
    if (!selectedCommissionId || !attendanceDate) return; 
    setSavingAttendance(true); 
    setAttendanceSaveMsg(null);
    try { 
      await saveAttendanceSheet({ commissionId:selectedCommissionId, date:attendanceDate, records:attendanceStudents.map((s) => ({ studentId:s.student.id, status:s.attendance.status, notes:s.attendance.notes||'' })) }); 
      setAttendanceSaveMsg(`✅ Asistencia guardada ${attendanceDate}`); 
      fetchAttendance(); 
      setTimeout(() => setAttendanceSaveMsg(null), 4000); 
    } catch { alert('Error al guardar asistencia'); } 
    finally { setSavingAttendance(false); }
  };

  const handleOpenHistoryModal = async (dateStr, mode='VIEW') => { 
    try { 
      const sheet = await getAttendanceSheet(selectedCommissionId, dateStr); 
      setAttModalState({ isOpen:true, mode, date:dateStr, students:Array.isArray(sheet) ? sheet : [] }); 
    } catch { alert('Error al obtener detalle de fecha'); } 
  };

  const handleSaveProfile = async (e) => { 
    e.preventDefault(); 
    try { 
      await updateTeacherProfile(profileForm); 
      setProfileMsg('Ficha actualizada correctamente'); 
      setTimeout(() => { setProfileMsg(''); setIsProfileModalOpen(false); }, 2000); 
    } catch { setProfileMsg('Error al actualizar la ficha'); } 
  };

  const renderStatusBadge = (status) => status==='PAID'? <Badge variant="success" showDot>PAGADA</Badge> : status==='APPROVED'? <Badge variant="info" showDot>APROBADA</Badge> : <Badge variant="warning" showDot>BORRADOR</Badge>;
  const selectedCommObj = commissions.find((c) => Number(c.id) === Number(selectedCommissionId));

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
      <OneLine>
        <div>
          <h2 style={{ margin:0, fontSize:'18px', fontWeight:800 }}>Panel del Docente</h2>
          <p style={{ margin:0, fontSize:'12px', color:'#64748b' }}>Comisiones, asistencias, reemplazos y haberes por turno</p>
        </div>
        <div style={{ marginLeft:'auto', display:'flex', gap:'8px' }}>
          <Button variant="outline" size="sm" onClick={() => setIsProfileModalOpen(true)}>👤 Mi Ficha</Button>
          <Button variant="primary" size="sm" onClick={() => setIsSubModalOpen(true)}>➕ Registrar Suplencia</Button>
        </div>
      </OneLine>

      <OneLine gap={8}>
        {[
          { k:'schedule', l:'📅 Horarios' },
          { k:'attendance', l:'📋 Asistencia' },
          { k:'hours', l:'⏱ Turnos y Horas' },
          { k:'payrolls', l:'💵 Liquidaciones' }
        ].map(t => (
          <button 
            key={t.k} 
            onClick={() => setActiveTab(t.k)} 
            style={{ 
              flex:'0 0 auto', 
              padding:'8px 14px', 
              borderRadius:'999px', 
              border:'1px solid #cbd5e1', 
              background: activeTab === t.k ? '#0f172a' : '#fff', 
              color: activeTab === t.k ? '#38bdf8' : '#334155', 
              fontWeight:700, 
              fontSize:'12px' 
            }}
          >
            {t.l}
          </button>
        ))}
      </OneLine>

      {activeTab === 'schedule' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(240px, 1fr))', gap:'12px' }}>
          {commissions.map((c) => (
            <div key={c.id} style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:'12px', padding:'14px', display:'flex', flexDirection:'column', gap:'8px' }}>
              <OneLine>
                <span style={{ fontWeight:700, color:'#0284c7', fontSize:'13px' }}>{c.course?.name}</span>
                <span style={{ fontFamily:'monospace', fontSize:'11px', background:'#f1f5f9', padding:'2px 8px', borderRadius:'999px' }}>{c.name}</span>
              </OneLine>
              <div style={{ fontSize:'12px', color:'#475569' }}>
                <div>📍 Aula: {c.room?.name || 'Por asignar'}</div>
                <div>🗓 Turno: {DAYS_MAP[c.dayOfWeek]} ({c.startTime}-{c.endTime})</div>
                <div>👥 Cupo: {c.quota} alumnos</div>
              </div>
              <div style={{ display:'flex', justifyContent:'flex-end', borderTop:'1px solid #f1f5f9', paddingTop:'8px' }}>
                <Button size="sm" variant="primary" onClick={() => { setSelectedCommissionId(String(c.id)); setActiveTab('attendance'); }}>
                  📋 Tomar Asistencia
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'attendance' && (
        <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          <OneLine gap={8}>
            <button onClick={() => setAttendanceSubTab('sheet')} style={{ padding:'6px 12px', borderRadius:'999px', border:'1px solid #cbd5e1', background: attendanceSubTab === 'sheet' ? '#0f172a' : '#fff', color: attendanceSubTab === 'sheet' ? '#38bdf8' : '#334155', fontWeight:700, fontSize:'11px' }}>Planilla del Día</button>
            <button onClick={() => setAttendanceSubTab('history')} style={{ padding:'6px 12px', borderRadius:'999px', border:'1px solid #cbd5e1', background: attendanceSubTab === 'history' ? '#0f172a' : '#fff', color: attendanceSubTab === 'history' ? '#38bdf8' : '#334155', fontWeight:700, fontSize:'11px' }}>Historial ({attendanceHistory.length})</button>
          </OneLine>
          {attendanceSaveMsg && (
            <div style={{ padding:'10px', background:'#dcfce7', border:'1px solid #86efac', borderRadius:'8px', color:'#15803d', fontWeight:700, fontSize:'12px', display:'flex', justifyContent:'space-between' }}>
              <span>{attendanceSaveMsg}</span>
              <button onClick={() => setAttendanceSaveMsg(null)} style={{ background:'none', border:'none', fontWeight:800 }}>✕</button>
            </div>
          )}

          {attendanceSubTab === 'sheet' && (
            <FormSection title="Planilla de Asistencia" icon="📋">
              <TwoCol>
                <div>
                  <label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Comisión</label>
                  <select value={selectedCommissionId} onChange={(e) => { setSelectedCommissionId(e.target.value); setSheetPage(1); }} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1', fontWeight:700 }}>
                    <option value="">-- Seleccione --</option>
                    {commissions.map((c) => <option key={c.id} value={c.id}>{c.course?.name} ({c.name})</option>)}
                  </select>
                </div>
                <div style={{ display:'flex', gap:'8px' }}>
                  <div style={{ flex:1 }}>
                    <label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Fecha</label>
                    <Input type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} />
                  </div>
                  <div style={{ flex:1 }}>
                    <label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Buscar Alumno</label>
                    <Input placeholder="Alumno o DNI..." value={sheetSearchTerm} onChange={(e) => { setSheetSearchTerm(e.target.value); setSheetPage(1); }} />
                  </div>
                </div>
              </TwoCol>
              <div style={{ marginTop:'12px', border:'1px solid #e2e8f0', borderRadius:'10px', overflow:'hidden' }}>
                <table style={{ width:'100%', fontSize:'12px', borderCollapse:'collapse' }}>
                  <thead style={{ background:'#0f172a', color:'#38bdf8', fontSize:'11px', textTransform:'uppercase' }}>
                    <tr>
                      <th style={{ padding:'10px', textAlign:'left' }}>DNI</th>
                      <th style={{ padding:'10px', textAlign:'left' }}>Alumno</th>
                      <th style={{ padding:'10px', textAlign:'center' }}>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedSheetStudents.length > 0 ? paginatedSheetStudents.map((item) => (
                      <tr key={item.student.id} style={{ borderBottom:'1px solid #f1f5f9' }}>
                        <td style={{ padding:'10px', fontFamily:'monospace', fontWeight:600 }}>{item.student.dni}</td>
                        <td style={{ padding:'10px', fontWeight:700 }}>{item.student.lastName}, {item.student.firstName}</td>
                        <td style={{ padding:'10px', textAlign:'center' }}>
                          <div style={{ display:'flex', gap:'4px', justifyContent:'center' }}>
                            {['PRESENT','ABSENT','JUSTIFIED'].map((s) => (
                              <button key={s} type="button" onClick={() => setAttendanceStudents((prev) => prev.map((st) => st.student.id === item.student.id ? {...st, attendance:{...st.attendance, status:s}} : st))} style={{ padding:'4px 8px', borderRadius:'999px', border:'1px solid #cbd5e1', background: item.attendance.status === s ? (s === 'PRESENT' ? '#dcfce7' : s === 'ABSENT' ? '#ffe4e6' : '#fef9c3') : '#fff', fontWeight:700, fontSize:'10px' }}>
                                {s === 'PRESENT' ? 'Presente' : s === 'ABSENT' ? 'Ausente' : 'Justif'}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={3} style={{ padding:'16px', textAlign:'center', color:'#94a3b8', fontStyle:'italic' }}>No hay alumnos inscriptos</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div style={{ display:'flex', justifyContent:'flex-end', marginTop:'12px', borderTop:'1px solid #e2e8f0', paddingTop:'12px' }}>
                <Button variant="primary" onClick={handleSaveAttendanceSheet} isLoading={savingAttendance} disabled={attendanceStudents.length === 0}>💾 Guardar Planilla</Button>
              </div>
            </FormSection>
          )}

          {attendanceSubTab === 'history' && (
            <FormSection title="Historial de Fechas" icon="📅">
              <TwoCol>
                <div style={{ display:'flex', gap:'8px' }}>
                  <div style={{ flex:1 }}><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Desde</label><Input type="date" value={historyStartDate} onChange={(e) => { setHistoryStartDate(e.target.value); setHistoryPage(1); }} /></div>
                  <div style={{ flex:1 }}><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Hasta</label><Input type="date" value={historyEndDate} onChange={(e) => { setHistoryEndDate(e.target.value); setHistoryPage(1); }} /></div>
                </div>
                <Input placeholder="Buscar fecha Ej: 2026-03..." value={historySearchTerm} onChange={(e) => { setHistorySearchTerm(e.target.value); setHistoryPage(1); }} />
              </TwoCol>
              <div style={{ marginTop:'12px', border:'1px solid #e2e8f0', borderRadius:'10px', overflowX:'auto' }}>
                <table style={{ width:'100%', fontSize:'12px', borderCollapse:'collapse' }}>
                  <thead style={{ background:'#0f172a', color:'#38bdf8', fontSize:'11px', textTransform:'uppercase' }}>
                    <tr>
                      <th style={{ padding:'10px' }}>Fecha</th>
                      <th style={{ padding:'10px', textAlign:'center' }}>Pres</th>
                      <th style={{ padding:'10px', textAlign:'center' }}>Aus</th>
                      <th style={{ padding:'10px', textAlign:'center' }}>Just</th>
                      <th style={{ padding:'10px', textAlign:'center' }}>Total</th>
                      <th style={{ padding:'10px', textAlign:'right' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedHistory.length > 0 ? paginatedHistory.map((row) => (
                      <tr key={row.date} style={{ borderBottom:'1px solid #f1f5f9' }}>
                        <td style={{ padding:'10px', fontFamily:'monospace', fontWeight:700 }}>{row.date}</td>
                        <td style={{ padding:'10px', textAlign:'center', fontWeight:700, color:'#16a34a' }}>{row.present}</td>
                        <td style={{ padding:'10px', textAlign:'center', fontWeight:700, color:'#e11d48' }}>{row.absent}</td>
                        <td style={{ padding:'10px', textAlign:'center', fontWeight:700, color:'#ca8a04' }}>{row.justified}</td>
                        <td style={{ padding:'10px', textAlign:'center', fontFamily:'monospace', fontWeight:700 }}>{row.total}</td>
                        <td style={{ padding:'10px', textAlign:'right' }}>
                          <div style={{ display:'flex', gap:'4px', justifyContent:'flex-end' }}>
                            <Button size="sm" variant="outline" onClick={() => handleOpenHistoryModal(row.date,'VIEW')}>👁 Ver</Button>
                            <Button size="sm" variant="accent" onClick={() => handleOpenHistoryModal(row.date,'EDIT')}>✏ Editar</Button>
                          </div>
                        </td>
                      </tr>
                    )) : <tr><td colSpan={6} style={{ padding:'16px', textAlign:'center', color:'#94a3b8', fontStyle:'italic' }}>Sin registros</td></tr>}
                  </tbody>
                </table>
              </div>
            </FormSection>
          )}
        </div>
      )}

      {activeTab === 'hours' && (
        <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          <FormSection title="Filtros Carga por Turnos" icon="⏱">
            <TwoCol>
              <div style={{ display:'flex', gap:'8px' }}>
                {isAdmin && teachers.length > 0 && (
                  <div style={{ flex:1 }}>
                    <label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Docente</label>
                    <select value={selectedTeacherId} onChange={(e) => setSelectedTeacherId(e.target.value)} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1', fontWeight:700 }}>
                      {teachers.map((t) => <option key={t.id} value={t.id}>{t.lastName}, {t.firstName}</option>)}
                    </select>
                  </div>
                )}
                <div style={{ flex:1 }}>
                  <label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Mes</label>
                  <select value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1' }}>
                    {MONTHS_LIST.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <div style={{ width:'90px' }}>
                  <label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Año</label>
                  <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1' }}>
                    <option value={2026}>2026</option>
                    <option value={2025}>2025</option>
                  </select>
                </div>
              </div>
              <div style={{ display:'flex', gap:'8px', alignItems:'flex-end' }}>
                <Input placeholder="Curso o suplencia..." value={cutoffFilter} onChange={(e) => setCutoffFilter(e.target.value)} />
                <Button variant="outline" size="sm" onClick={() => setIsSummaryModalOpen(true)} style={{ flex:'0 0 auto' }}>📊 Resumen</Button>
              </div>
            </TwoCol>
          </FormSection>

          <ThreeCol>
            <div style={{ padding:'12px', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:'12px' }}>
              <span style={{ fontSize:'10px', fontWeight:700, textTransform:'uppercase', color:'#64748b' }}>Turnos Trabajados Netos</span>
              <div style={{ fontSize:'18px', fontWeight:800, color:'#0284c7' }}>{workedHours?.netTurns || workedHours?.workedTurns || 0} turnos</div>
              <span style={{ fontSize:'11px', color:'#64748b', fontFamily:'monospace' }}>Equivalente a {workedHours?.netHours || 0} hs reloj</span>
            </div>
            <div style={{ padding:'12px', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:'12px' }}>
              <span style={{ fontSize:'10px', fontWeight:700, textTransform:'uppercase', color:'#64748b' }}>Valor Hora Ponderado (Est.)</span>
              <div style={{ fontFamily:'monospace', fontWeight:800, fontSize:'16px' }}>{formatCurrency(workedHours?.hourlyRate || 0)}</div>
              <span style={{ fontSize:'11px', color:'#64748b' }}>Incluye titulares y suplencias</span>
            </div>
            <div style={{ padding:'12px', background:'#0f172a', borderRadius:'12px', color:'#fff' }}>
              <span style={{ fontSize:'10px', fontWeight:700, textTransform:'uppercase', color:'#38bdf8' }}>Estimación Total Haberes</span>
              <div style={{ fontFamily:'monospace', fontWeight:900, fontSize:'18px', color:'#34d399' }}>{formatCurrency(workedHours?.estimatedTotalAmount || 0)}</div>
            </div>
          </ThreeCol>
        </div>
      )}

      {activeTab === 'payrolls' && (
        <FormSection title="Historial Liquidaciones Recibidas" icon="💵">
          <div style={{ border:'1px solid #e2e8f0', borderRadius:'10px', overflowX:'auto' }}>
            <table style={{ width:'100%', fontSize:'12px', borderCollapse:'collapse' }}>
              <thead style={{ background:'#0f172a', color:'#38bdf8', fontSize:'11px', textTransform:'uppercase' }}>
                <tr>
                  <th style={{ padding:'10px' }}>Período</th>
                  <th style={{ padding:'10px' }}>Turnos</th>
                  <th style={{ padding:'10px' }}>Monto Neto</th>
                  <th style={{ padding:'10px' }}>Estado</th>
                  <th style={{ padding:'10px', textAlign:'right' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {payrolls.map((p) => (
                  <tr key={p.id} style={{ borderBottom:'1px solid #f1f5f9' }}>
                    <td style={{ padding:'10px', fontWeight:700 }}>{String(p.periodMonth).padStart(2,'0')}/{p.periodYear}</td>
                    <td style={{ padding:'10px', fontFamily:'monospace', fontWeight:700 }}>{p.workedTurns || p.totalTurns || 0} turnos</td>
                    <td style={{ padding:'10px', fontFamily:'monospace', fontWeight:700, color:'#059669' }}>{formatCurrency(p.netAmount)}</td>
                    <td style={{ padding:'10px' }}>{renderStatusBadge(p.status)}</td>
                    <td style={{ padding:'10px', textAlign:'right' }}>
                      <Button size="sm" variant="outline" onClick={() => setSelectedPayroll(p)}>👁 Ver Recibo</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FormSection>
      )}

      {/* Modal Ficha Docente */}
      <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} title="👤 Mi Ficha Personal Docente" size="md">
        {profileMsg && <div style={{ padding:'10px', background:'#e0f2fe', border:'1px solid #7dd3fc', color:'#0369a1', borderRadius:'8px', fontWeight:700, fontSize:'12px', marginBottom:'12px' }}>{profileMsg}</div>}
        <form onSubmit={handleSaveProfile} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          <TwoCol>
            <Input label="Nombre" value={profileForm.firstName} onChange={(e) => setProfileForm({...profileForm, firstName:e.target.value})} required />
            <Input label="Apellido" value={profileForm.lastName} onChange={(e) => setProfileForm({...profileForm, lastName:e.target.value})} required />
          </TwoCol>
          <TwoCol>
            <Input label="DNI / Documento" value={profileForm.dni} onChange={(e) => setProfileForm({...profileForm, dni:e.target.value})} required />
            <Input label="Teléfono" value={profileForm.phone} onChange={(e) => setProfileForm({...profileForm, phone:e.target.value})} />
          </TwoCol>
          <Input label="Email Contacto" type="email" value={profileForm.email} onChange={(e) => setProfileForm({...profileForm, email:e.target.value})} required />
          <div style={{ display:'flex', justifyContent:'flex-end', gap:'8px', borderTop:'1px solid #e2e8f0', paddingTop:'12px' }}>
            <Button type="button" variant="outline" onClick={() => setIsProfileModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="primary">💾 Guardar Cambios</Button>
          </div>
        </form>
      </Modal>

      <WorkHoursSummaryModal isOpen={isSummaryModalOpen} onClose={() => setIsSummaryModalOpen(false)} workedHours={workedHours} />
      <AttendanceModal isOpen={attModalState.isOpen} onClose={() => setAttModalState({...attModalState, isOpen:false})} mode={attModalState.mode} date={attModalState.date} commissionName={selectedCommObj?.name||'Comisión'} initialStudents={attModalState.students} onSave={async (savedDate, updatedStudents) => { await saveAttendanceSheet({ commissionId:selectedCommissionId, date:savedDate, records:updatedStudents.map((s) => ({ studentId:s.student.id, status:s.attendance.status, notes:s.attendance.notes||'' })) }); fetchAttendance(); }} />
      <PayrollDetailModal isOpen={!!selectedPayroll} onClose={() => setSelectedPayroll(null)} payroll={selectedPayroll} />
      <SubstitutionModal isOpen={isSubModalOpen} onClose={() => setIsSubModalOpen(false)} onSubmit={async (formData) => { await createSubstitution(formData); setIsSubModalOpen(false); alert('Suplencia registrada correctamente'); }} commissions={commissions} teachers={teachers} />
    </div>
  );
}