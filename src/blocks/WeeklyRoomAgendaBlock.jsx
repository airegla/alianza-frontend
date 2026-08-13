import React from 'react';

const HOURS = Array.from({ length: 15 }, (_, i) => `${(i + 8).toString().padStart(2, '0')}:00`);
const DAYS = [
  { id: 1, name: 'Lunes' }, { id: 2, name: 'Martes' }, { id: 3, name: 'Miércoles' },
  { id: 4, name: 'Jueves' }, { id: 5, name: 'Viernes' }, { id: 6, name: 'Sábado' }
];

export default function WeeklyRoomAgendaBlock({ schedules = [], onSelectCommission }) {
  
  // Función para determinar si una comisión ocurre en una hora específica
  const getCommissionForSlot = (dayId, hour) => {
    return schedules.find(s => 
      Number(s.dayOfWeek) === dayId &&
      parseInt(s.startTime.split(':')[0]) <= parseInt(hour) &&
      parseInt(s.endTime.split(':')[0]) > parseInt(hour)
    );
  };

  return (
    <div className="overflow-x-auto bg-white rounded-lg border border-slate-200 shadow-sm">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="bg-slate-900 text-sky-400">
            <th className="p-3 border-r border-slate-700 w-20">Hora</th>
            {DAYS.map(d => <th key={d.id} className="p-3 border-r border-slate-700">{d.name}</th>)}
          </tr>
        </thead>
        <tbody>
          {HOURS.map((hour) => (
            <tr key={hour} className="border-b border-slate-100 h-16">
              <td className="p-2 font-bold text-slate-500 bg-slate-50 border-r text-center">{hour}</td>
              {DAYS.map((day) => {
                const comm = getCommissionForSlot(day.id, hour);
                return (
                  <td key={`${day.id}-${hour}`} className="border-r border-slate-100 p-0.5 relative">
                    {comm ? (
                      <div 
                        onClick={() => onSelectCommission(comm)}
                        className="bg-sky-50 border-l-4 border-sky-500 p-1.5 h-full rounded cursor-pointer hover:bg-sky-100 transition-colors"
                      >
                        <div className="font-bold text-sky-900 text-[10px] truncate">{comm.course?.name}</div>
                        <div className="text-[9px] text-sky-700 truncate">{comm.name}</div>
                        <div className="text-[9px] text-slate-500 truncate mt-0.5">📍 {comm.room?.name}</div>
                      </div>
                    ) : null}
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