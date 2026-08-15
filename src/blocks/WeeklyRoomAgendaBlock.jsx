/**
 * Nombre: WeeklyRoomAgendaBlock.jsx
 * Ruta relativa: frontend/src/blocks/WeeklyRoomAgendaBlock.jsx
 * Descripción: Grilla horaria aulas con concurrencia y layout nuevo estilo.
 */

import React from 'react';

const HOURS = Array.from({length:15}, (_,i)=> `${(i+8).toString().padStart(2,'0')}:00`);
const DAYS = [{id:1,key:'MONDAY',name:'Lunes'},{id:2,key:'TUESDAY',name:'Martes'},{id:3,key:'WEDNESDAY',name:'Miércoles'},{id:4,key:'THURSDAY',name:'Jueves'},{id:5,key:'FRIDAY',name:'Viernes'},{id:6,key:'SATURDAY',name:'Sábado'}];

export default function WeeklyRoomAgendaBlock({ schedules=[], onSelectCommission }) {
  const getCommissionsForSlot = (dayObj, hourStr) => {
    const slotHour=parseInt(hourStr.split(':')[0],10);
    return (schedules||[]).filter((s)=>{ const matchDay=Number(s.dayOfWeek)===dayObj.id || String(s.dayOfWeek).toUpperCase()===dayObj.key; if(!matchDay||!s.startTime||!s.endTime) return false; const startHour=parseInt(s.startTime.split(':')[0],10); const endHour=parseInt(s.endTime.split(':')[0],10); return slotHour>=startHour && slotHour<endHour; });
  };
  return (
    <div style={{ overflowX:'auto', background:'#fff', borderRadius:'12px', border:'1px solid #e2e8f0' }}>
      <table style={{ width:'100%', borderCollapse:'collapse', minWidth:'700px', fontSize:'12px' }}>
        <thead><tr style={{ background:'#0f172a', color:'#38bdf8', fontSize:'11px', textTransform:'uppercase' }}><th style={{ padding:'10px', borderRight:'1px solid #1e293b', width:'80px', textAlign:'center' }}>Hora</th>{DAYS.map((d)=><th key={d.id} style={{ padding:'10px', borderRight:'1px solid #1e293b', textAlign:'center' }}>{d.name}</th>)}</tr></thead>
        <tbody>{HOURS.map((hour)=><tr key={hour} style={{ borderBottom:'1px solid #f1f5f9' }}><td style={{ padding:'8px', fontFamily:'monospace', fontWeight:700, color:'#64748b', background:'#f8fafc', borderRight:'1px solid #e2e8f0', textAlign:'center' }}>{hour}</td>{DAYS.map((day)=>{ const comms=getCommissionsForSlot(day, hour); return <td key={`${day.id}-${hour}`} style={{ borderRight:'1px solid #f1f5f9', padding:'4px', verticalAlign:'top' }}><div style={{ display:'flex', flexDirection:'column', gap:'4px' }}>{comms.map((comm)=>{ const courseName=comm?.course?.name||comm?.commission?.course?.name||'Comisión'; const commissionName=comm?.name||comm?.commission?.name; const roomName=comm?.room?.name||comm?.roomName; return <div key={comm.id} onClick={()=> onSelectCommission && onSelectCommission(comm)} style={{ background:'#f0f9ff', borderLeft:'4px solid #0284c7', padding:'6px', borderRadius:'6px', cursor:'pointer' }}><div style={{ fontWeight:700, fontSize:'11px', color:'#0c4a6e', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{courseName}</div>{commissionName && <div style={{ fontSize:'10px', color:'#0369a1' }}>{commissionName}</div>}{roomName && <div style={{ fontSize:'10px', color:'#64748b', fontFamily:'monospace' }}>📍 {roomName}</div>}</div>; })}</div></td>; })}</tr>)}</tbody>
      </table>
    </div>
  );
}
