/**
 * Nombre: FeeGeneratorBlock.jsx
 * Ruta: frontend/src/blocks/FeeGeneratorBlock.jsx
 * Descripción: Emisión de cuotas con layout 2 columnas forzado y filtros en una fila.
 */

import React, { useState, useEffect } from 'react';
import { getUsers } from '../api/userApi';
import { getCourses } from '../api/academicApi';
import { generateMonthlyFees, getPrices } from '../api/financeApi';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TwoCol, FormSection, OneLine } from '../ui/FormLayout';

export default function FeeGeneratorBlock({ onSuccess }) {
  const [feeType, setFeeType] = useState('ALL');
  const [mode, setMode] = useState('MASSIVE');
  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [prices, setPrices] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadData(); }, []);
  const loadData = async () => {
    try {
      const [uRes, cRes, pRes] = await Promise.all([getUsers({ limit: 300 }), getCourses(), getPrices()]);
      const userList = Array.isArray(uRes?.data)? uRes.data : Array.isArray(uRes)? uRes : [];
      setUsers(userList); if (userList.length>0) setSelectedStudentId(String(userList[0].id));
      setCourses(Array.isArray(cRes)? cRes : cRes?.data || []);
      setPrices(Array.isArray(pRes?.data)? pRes.data : Array.isArray(pRes)? pRes : []);
    } catch {}
  };
  useEffect(() => {
    if (feeType==='COURSE_FEE' && selectedCourseId) {
      const found = prices.find((p)=> p.courseId===Number(selectedCourseId)); if (found) setAmount(String(found.amount));
    } else if (feeType==='MEMBERSHIP_FEE') {
      const found = prices.find((p)=> p.itemType==='MEMBER_ANNUAL_FEE'); if (found) setAmount(String(found.amount));
    } else if (feeType==='ALL') setAmount('');
  }, [feeType, selectedCourseId, prices]);

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const payload = { feeType, mode, month:Number(month), year:Number(year), amount: amount && Number(amount)>0? Number(amount):null, dueDate: dueDate||null, studentId: mode==='INDIVIDUAL' && selectedStudentId? Number(selectedStudentId):null, courseId: feeType!=='MEMBERSHIP_FEE' && selectedCourseId? Number(selectedCourseId):null };
      const res = await generateMonthlyFees(payload); const dataObj = res?.data || res; alert(`Generadas: ${dataObj?.totalGenerated ?? 0} | Omitidas: ${dataObj?.totalSkipped ?? 0}`); if (onSuccess) onSuccess();
    } catch (err) { alert(err.response?.data?.message || 'Error'); } finally { setLoading(false); }
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
      <FormSection title="Emisión y Generación de Cuotas" icon="⚡" variant="muted">
        <p style={{ fontSize:'12px', color:'#64748b', margin:'0 0 10px 0' }}>Generá débitos en Cta Cte para cursada y/o cuota social masiva o individual.</p>
      </FormSection>

      <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
        <FormSection title="Modalidad y Tipo" icon="⚙">
          <TwoCol>
            <div><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Tipo de Cuota</label><select value={feeType} onChange={(e)=>setFeeType(e.target.value)} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1', fontWeight:700 }}><option value="ALL">🔄 Todas (Cursada + Social)</option><option value="COURSE_FEE">📚 Solo Cursada</option><option value="MEMBERSHIP_FEE">🏛 Solo Social</option></select></div>
            <div><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Alcance</label><select value={mode} onChange={(e)=>setMode(e.target.value)} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1', fontWeight:700 }}><option value="MASSIVE">⚡ Masiva</option><option value="INDIVIDUAL">👤 Individual</option></select></div>
          </TwoCol>
        </FormSection>

        <FormSection title="Destinatarios" icon="🎯">
          <TwoCol>
            {mode==='INDIVIDUAL' && <div><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Alumno / Socio</label><select value={selectedStudentId} onChange={(e)=>setSelectedStudentId(e.target.value)} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1' }} required={mode==='INDIVIDUAL'}><option value="">-- Seleccione --</option>{users.map((u)=><option key={u.id} value={u.id}>{u.lastName}, {u.firstName}</option>)}</select></div>}
            {feeType!=='MEMBERSHIP_FEE' && <div><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Filtrar por Curso (opcional)</label><select value={selectedCourseId} onChange={(e)=>setSelectedCourseId(e.target.value)} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1' }}><option value="">-- Todos los Cursos --</option>{courses.map((c)=><option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}</select></div>}
          </TwoCol>
        </FormSection>

        <FormSection title="Período y Monto" icon="📅">
          <TwoCol>
            <div><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Mes</label><select value={month} onChange={(e)=>setMonth(e.target.value)} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1' }}>{[...Array(12)].map((_,i)=><option key={i+1} value={i+1}>{String(i+1).padStart(2,'0')} - {new Date(2026,i,1).toLocaleString('es-ES',{month:'long'}).toUpperCase()}</option>)}</select></div>
            <div><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Año</label><input type="number" value={year} onChange={(e)=>setYear(e.target.value)} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1', fontFamily:'monospace', fontWeight:700 }} required/></div>
          </TwoCol>
          <div style={{ height:'12px' }} />
          <TwoCol>
            <Input label="Monto Manual (opcional)" type="number" step="0.01" placeholder="Auto según lista" value={amount} onChange={(e)=>setAmount(e.target.value)} />
            <div><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Vencimiento</label><input type="date" value={dueDate} onChange={(e)=>setDueDate(e.target.value)} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1' }}/></div>
          </TwoCol>
        </FormSection>

        <div style={{ display:'flex', justifyContent:'flex-end', borderTop:'1px solid #e2e8f0', paddingTop:'12px' }}><Button type="submit" variant="primary" disabled={loading}>{loading? 'Procesando...' : '🚀 Emitir y Cargar en Cta Cte'}</Button></div>
      </form>
    </div>
  );
}
