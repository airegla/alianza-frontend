/**
 * Nombre: AttendanceModal.jsx
 * Ruta relativa: frontend/src/blocks/AttendanceModal.jsx
 * Descripción: Asistencia con buscador en una fila y layout 2 columnas nuevo estilo.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { TwoCol, OneLine, FormSection } from '../ui/FormLayout';

export default function AttendanceModal({ isOpen, onClose, mode='VIEW', date, commissionName, initialStudents=[], onSave }) {
  const [students, setStudents] = useState([]);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(()=>{ setStudents(initialStudents||[]); setSearchTerm(''); setCurrentPage(1); }, [initialStudents, isOpen]);
  const filteredStudents = useMemo(()=>{ if (!searchTerm.trim()) return students; const term=searchTerm.toLowerCase(); return students.filter((st)=>{ const fullName=`${st.student?.lastName||''} ${st.student?.firstName||''}`.toLowerCase(); const dni=(st.student?.dni||'').toLowerCase(); return fullName.includes(term)||dni.includes(term); }); }, [students, searchTerm]);
  const totalPages = Math.ceil(filteredStudents.length/itemsPerPage)||1;
  const paginatedStudents = useMemo(()=>{ const start=(currentPage-1)*itemsPerPage; return filteredStudents.slice(start, start+itemsPerPage); }, [filteredStudents, currentPage]);
  const handleStatusChange = (studentId, status) => { if (mode==='VIEW') return; setStudents((prev)=> prev.map((item)=> item.student.id===studentId? {...item, attendance:{...item.attendance, status}}:item)); };
  const handleSave = async () => { setSaving(true); try { if (onSave) await onSave(date, students); onClose(); } catch { alert('Error guardar asistencia'); } finally { setSaving(false); } };
  const renderStatusBadge = (status) => status==='PRESENT'? <Badge variant="success" showDot>Presente</Badge> : status==='ABSENT'? <Badge variant="danger" showDot>Ausente</Badge> : status==='JUSTIFIED'? <Badge variant="warning" showDot>Justificado</Badge> : <Badge variant="neutral" showDot>Sin registro</Badge>;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${mode==='VIEW'? 'Consulta':'Edición'} Asistencia - ${date}`} size="lg">
      <div style={{ display:'flex', flexDirection:'column', gap:'14px', fontSize:'12px' }}>
        <div style={{ background:'#0f172a', color:'#38bdf8', padding:'12px', borderRadius:'10px', display:'flex', justifyContent:'space-between', fontWeight:700, fontSize:'12px' }}><span>📍 {commissionName}</span><span>📅 {date}</span></div>

        <FormSection title="Alumnos" icon="👥">
          <OneLine><Input placeholder="🔍 Buscar alumno por nombre o DNI..." value={searchTerm} onChange={(e)=>{ setSearchTerm(e.target.value); setCurrentPage(1); }} /></OneLine>
          <div style={{ marginTop:'12px', maxHeight:'320px', overflowY:'auto', border:'1px solid #e2e8f0', borderRadius:'10px' }}>
            <table style={{ width:'100%', fontSize:'12px', borderCollapse:'collapse' }}>
              <thead style={{ background:'#0f172a', color:'#38bdf8', fontSize:'11px', textTransform:'uppercase', position:'sticky', top:0 }}><tr><th style={{ padding:'8px', textAlign:'left' }}>DNI</th><th style={{ padding:'8px', textAlign:'left' }}>Alumno</th><th style={{ padding:'8px', textAlign:'center' }}>Estado</th></tr></thead>
              <tbody>{paginatedStudents.length>0? paginatedStudents.map((st)=><tr key={st.student.id} style={{ borderBottom:'1px solid #f1f5f9' }}><td style={{ padding:'8px', fontFamily:'monospace', fontWeight:600 }}>{st.student.dni}</td><td style={{ padding:'8px', fontWeight:700 }}>{st.student.lastName}, {st.student.firstName}</td><td style={{ padding:'8px', textAlign:'center' }}>{mode==='VIEW'? renderStatusBadge(st.attendance?.status): <div style={{ display:'flex', gap:'4px', justifyContent:'center' }}>{['PRESENT','ABSENT','JUSTIFIED'].map((s)=> <button key={s} type="button" onClick={()=>handleStatusChange(st.student.id,s)} style={{ padding:'4px 8px', borderRadius:'999px', border:'1px solid #cbd5e1', background: st.attendance?.status===s? (s==='PRESENT'? '#dcfce7': s==='ABSENT'? '#ffe4e6':'#fef9c3'):'#fff', fontWeight:700, fontSize:'10px' }}>{s==='PRESENT'? 'Presente': s==='ABSENT'? 'Ausente':'Justif'}</button>)}</div>}</td></tr>):<tr><td colSpan={3} style={{ padding:'16px', textAlign:'center', color:'#94a3b8', fontStyle:'italic' }}>No hay alumnos</td></tr>}</tbody>
            </table>
          </div>
          <OneLine gap={8}>
            <span style={{ fontFamily:'monospace', fontSize:'11px', color:'#64748b' }}>Mostrando <strong>{paginatedStudents.length}</strong> de <strong>{filteredStudents.length}</strong></span>
            <div style={{ marginLeft:'auto', display:'flex', gap:'6px', alignItems:'center' }}><Button size="sm" variant="outline" disabled={currentPage===1} onClick={()=>setCurrentPage(p=>Math.max(1,p-1))}>◀ Ant</Button><span style={{ fontFamily:'monospace', fontWeight:700 }}>{currentPage}/{totalPages}</span><Button size="sm" variant="outline" disabled={currentPage===totalPages} onClick={()=>setCurrentPage(p=>Math.min(totalPages,p+1))}>Sig ▶</Button></div>
          </OneLine>
        </FormSection>

        <div style={{ display:'flex', justifyContent:'flex-end', gap:'8px', borderTop:'1px solid #e2e8f0', paddingTop:'12px' }}>
          <Button variant="outline" onClick={onClose}>{mode==='VIEW'? 'Cerrar':'Cancelar'}</Button>
          {mode==='EDIT' && <Button variant="primary" onClick={handleSave} isLoading={saving}>💾 Guardar Cambios</Button>}
        </div>
      </div>
    </Modal>
  );
}
