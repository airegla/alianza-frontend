/**
 * Nombre: WeeklyScheduleBlock.jsx
 * Ruta relativa: frontend/src/blocks/WeeklyScheduleBlock.jsx
 * Descripción: Grilla semanal cursada con layout de columnas responsivo (Estilo Moderno).
 */

import React from 'react';

const DAYS_HEADER = [
  { id: 1, key: 'MONDAY', name: 'Lunes' },
  { id: 2, key: 'TUESDAY', name: 'Martes' },
  { id: 3, key: 'WEDNESDAY', name: 'Miércoles' },
  { id: 4, key: 'THURSDAY', name: 'Jueves' },
  { id: 5, key: 'FRIDAY', name: 'Viernes' },
  { id: 6, key: 'SATURDAY', name: 'Sábado' }
];

export default function WeeklyScheduleBlock({ schedule, loading = false }) {
  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontFamily: 'monospace', fontSize: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
        ⌛ Cargando horario...
      </div>
    );
  }

  const getClassesForDay = (day) => {
    if (!schedule) return [];
    if (Array.isArray(schedule)) {
      return schedule.filter((item) => 
        Number(item.dayOfWeek) === day.id || 
        String(item.dayOfWeek).toUpperCase() === day.key || 
        String(item.dayOfWeek).toLowerCase() === day.name.toLowerCase()
      );
    }
    return schedule[day.id] || schedule[day.key] || schedule[day.name] || schedule[String(day.id)] || [];
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
      {DAYS_HEADER.map((day) => {
        const dayClasses = getClassesForDay(day);
        return (
          <div key={day.id} style={{ background: '#f8fafc', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ background: '#0f172a', color: '#38bdf8', padding: '6px', textAlign: 'center', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', borderRadius: '8px' }}>
              {day.name}
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {dayClasses.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', padding: '16px 0', fontSize: '11px' }}>
                  Sin cursada
                </div>
              ) : (
                dayClasses.map((item, idx) => (
                  <div key={item.commissionId || item.id || idx} style={{ background: '#fff', padding: '10px', borderRadius: '10px', border: '1px solid #bae6fd', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '11px', color: '#475569' }}>
                      ⏱ {item.startTime} - {item.endTime}
                    </div>
                    <strong style={{ fontSize: '12px', color: '#0f172a' }}>
                      {item.courseName || item.course?.name || 'Materia'}
                    </strong>
                    <span style={{ fontSize: '11px', color: '#0284c7', fontFamily: 'monospace' }}>
                      {item.commissionName || item.commission?.name || 'Comisión'}
                    </span>
                    {(item.roomName || item.room?.name) && (
                      <div style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace' }}>
                        📍 {item.roomName || item.room?.name}
                      </div>
                    )}
                    {(item.teacherName || item.teacher?.firstName) && (
                      <div style={{ fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>
                        👤 {item.teacherName || `${item.teacher?.lastName || ''}, ${item.teacher?.firstName || ''}`}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}