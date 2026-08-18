/**
 * Nombre: WeeklyRoomAgendaBlock.jsx
 * Ruta relativa: frontend/src/blocks/WeeklyRoomAgendaBlock.jsx
 * Descripción: Grilla horaria de aulas con normalización de turnos anidados y keys únicas por celda.
 */

import React from 'react';

const HOURS = Array.from({ length: 15 }, (_, i) => `${(i + 8).toString().padStart(2, '0')}:00`);
const DAYS = [
  { id: 1, key: 'MONDAY', name: 'Lunes' },
  { id: 2, key: 'TUESDAY', name: 'Martes' },
  { id: 3, key: 'WEDNESDAY', name: 'Miércoles' },
  { id: 4, key: 'THURSDAY', name: 'Jueves' },
  { id: 5, key: 'FRIDAY', name: 'Viernes' },
  { id: 6, key: 'SATURDAY', name: 'Sábado' }
];

const normalizeSchedules = (rawList = []) => {
  if (!Array.isArray(rawList)) return [];
  const items = [];

  rawList.forEach((item) => {
    // Caso 1: Viene una comisión con array de `schedules` anidados
    if (Array.isArray(item.schedules) && item.schedules.length > 0) {
      item.schedules.forEach((sch) => {
        items.push({
          id: sch.id || `${item.id}-${sch.dayOfWeek}-${sch.startTime}`,
          dayOfWeek: sch.dayOfWeek,
          startTime: sch.startTime,
          endTime: sch.endTime,
          roomName: sch.room?.name || item.room?.name || 'Sin Aula',
          courseName: item.course?.name || 'Curso',
          commissionName: item.name || 'Comisión',
          teacherName: item.teacher ? `${item.teacher.lastName}, ${item.teacher.firstName}` : null,
          rawCommission: item,
        });
      });
    } 
    // Caso 2: Viene un objeto horario directo (CommissionSchedule o estructura plana)
    else if (item.dayOfWeek && item.startTime) {
      items.push({
        id: item.id || `${item.commissionId || 'flat'}-${item.dayOfWeek}-${item.startTime}`,
        dayOfWeek: item.dayOfWeek,
        startTime: item.startTime,
        endTime: item.endTime,
        roomName: item.room?.name || item.roomName || item.commission?.room?.name || 'Sin Aula',
        courseName: item.course?.name || item.courseName || item.commission?.course?.name || 'Curso',
        commissionName: item.commission?.name || item.commissionName || item.name || 'Comisión',
        teacherName: item.teacherName || (item.commission?.teacher ? `${item.commission.teacher.lastName}, ${item.commission.teacher.firstName}` : null),
        rawCommission: item.commission || item,
      });
    }
  });

  return items;
};

export default function WeeklyRoomAgendaBlock({ schedules = [], onSelectCommission }) {
  const normalizedSchedules = normalizeSchedules(schedules);

  const getCommissionsForSlot = (dayObj, hourStr) => {
    const slotHour = parseInt(hourStr.split(':')[0], 10);
    return normalizedSchedules.filter((s) => {
      const matchDay = Number(s.dayOfWeek) === dayObj.id || String(s.dayOfWeek).toUpperCase() === dayObj.key;
      if (!matchDay || !s.startTime || !s.endTime) return false;
      const startHour = parseInt(s.startTime.split(':')[0], 10);
      const endHour = parseInt(s.endTime.split(':')[0], 10);
      return slotHour >= startHour && slotHour < endHour;
    });
  };

  return (
    <div style={{ overflowX: 'auto', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px', fontSize: '12px' }}>
        <thead>
          <tr style={{ background: '#0f172a', color: '#38bdf8', fontSize: '11px', textTransform: 'uppercase' }}>
            <th style={{ padding: '10px', borderRight: '1px solid #1e293b', width: '80px', textAlign: 'center' }}>Hora</th>
            {DAYS.map((d) => (
              <th key={d.id} style={{ padding: '10px', borderRight: '1px solid #1e293b', textAlign: 'center' }}>{d.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HOURS.map((hour) => (
            <tr key={hour} style={{ borderBottom: '1px solid #f1f5f9' }}>
              <td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: 700, color: '#64748b', background: '#f8fafc', borderRight: '1px solid #e2e8f0', textAlign: 'center' }}>{hour}</td>
              {DAYS.map((day) => {
                const comms = getCommissionsForSlot(day, hour);
                return (
                  <td key={`${day.id}-${hour}`} style={{ borderRight: '1px solid #f1f5f9', padding: '4px', verticalAlign: 'top' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {comms.map((item, idx) => (
                        <div
                          key={`${item.id}-${day.id}-${hour}-${idx}`}
                          onClick={() => onSelectCommission && onSelectCommission(item.rawCommission)}
                          style={{ background: '#f0f9ff', borderLeft: '4px solid #0284c7', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                        >
                          <div style={{ fontWeight: 700, fontSize: '11px', color: '#0c4a6e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.courseName}
                          </div>
                          <div style={{ fontSize: '10px', color: '#0369a1' }}>{item.commissionName}</div>
                          <div style={{ fontSize: '10px', color: '#64748b', fontFamily: 'monospace' }}>📍 {item.roomName}</div>
                        </div>
                      ))}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}