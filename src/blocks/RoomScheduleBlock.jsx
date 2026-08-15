/**
 * Nombre: RoomScheduleBlock.jsx
 * Ruta relativa: frontend/src/blocks/RoomScheduleBlock.jsx
 * Descripción: Grilla ocupación aulas por día con layout nuevo estilo.
 */

import React from 'react';

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];
const DAYS_LABEL = { MONDAY:'Lunes', TUESDAY:'Martes', WEDNESDAY:'Miércoles', THURSDAY:'Jueves', FRIDAY:'Viernes', SATURDAY:'Sábado' };

export function RoomScheduleBlock({ schedules=[] }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:'12px', fontSize:'12px' }}>
      {DAYS.map((day, index)=>{ const daySchedules=(schedules||[]).filter((s)=> String(s.dayOfWeek).toUpperCase()===day || String(s.dayOfWeek)===String(index+1)); return <div key={day} style={{ background:'#f8fafc', padding:'12px', borderRadius:'12px', border:'1px solid #e2e8f0', display:'flex', flexDirection:'column', gap:'10px' }}><h4 style={{ margin:0, fontWeight:800, fontSize:'11px', textTransform:'uppercase', textAlign:'center', borderBottom:'1px solid #e2e8f0', paddingBottom:'8px' }}>{DAYS_LABEL[day]}</h4>{daySchedules.length>0? <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>{daySchedules.map((item)=><div key={item.id} style={{ background:'#fff', padding:'10px', borderRadius:'10px', border:'1px solid #bae6fd', display:'flex', flexDirection:'column', gap:'4px' }}><div style={{ fontWeight:700, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>📍 {item.room?.name||'Sin Aula'}</div><div style={{ fontFamily:'monospace', fontWeight:700, fontSize:'11px', color:'#475569' }}>⏱ {item.startTime} - {item.endTime}</div><div style={{ fontSize:'12px' }}><strong style={{ color:'#0284c7', fontFamily:'monospace' }}>{item.commission?.course?.code||'CURSO'}</strong> <span style={{ color:'#475569' }}>({item.commission?.name||'Com'})</span></div>{item.commission?.teacher && <div style={{ fontSize:'11px', color:'#94a3b8', fontStyle:'italic', borderTop:'1px solid #f1f5f9', paddingTop:'4px' }}>👤 {item.commission.teacher.lastName}, {item.commission.teacher.firstName}</div>}</div>)}</div> : <div style={{ textAlign:'center', color:'#94a3b8', fontStyle:'italic', padding:'16px 0' }}>Sin clases</div>}</div>; })}
    </div>
  );
}

export default RoomScheduleBlock;
