import React from 'react';

const DAYS_HEADER = [
  { id: 1, name: 'Lunes' },
  { id: 2, name: 'Martes' },
  { id: 3, name: 'Miércoles' },
  { id: 4, name: 'Jueves' },
  { id: 5, name: 'Viernes' },
  { id: 6, name: 'Sábado' }
];

export default function WeeklyScheduleBlock({ schedule, loading }) {
  if (loading) return <div className="loading-spinner">Cargando horario...</div>;

  return (
    <div className="weekly-schedule-block">
      <div className="schedule-grid">
        {DAYS_HEADER.map((day) => {
          const dayClasses = schedule?.[day.id] || [];
          return (
            <div key={day.id} className="schedule-day-column">
              <div className="day-header">{day.name}</div>
              <div className="day-classes-list">
                {dayClasses.length === 0 ? (
                  <div className="empty-slot">Sin cursada</div>
                ) : (
                  dayClasses.map((item) => (
                    <div key={item.commissionId} className="class-card">
                      <span className="class-time">
                        {item.startTime} - {item.endTime} hs
                      </span>
                      <strong className="class-course">{item.courseName}</strong>
                      <span className="class-comm">{item.commissionName}</span>
                      <div className="class-meta">
                        <span>📍 {item.roomName}</span>
                        <span>👤 {item.teacherName}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}