// Visualizador de ocupación de salas y horarios
import { formatDayOfWeek } from '../utils/formatters';

export const RoomScheduleBlock = ({ schedules }) => {
  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {days.map((day) => {
        const daySchedules = schedules.filter((s) => s.dayOfWeek === day);

        return (
          <div key={day} className="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <h4 className="font-bold text-gray-700 text-center border-b pb-2 mb-3">
              {formatDayOfWeek(day)}
            </h4>
            {daySchedules.length > 0 ? (
              <div className="flex flex-col gap-2">
                {daySchedules.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-2.5 rounded shadow-sm border border-blue-200 text-xs"
                  >
                    <div className="font-bold text-blue-900">{item.room.name}</div>
                    <div className="text-gray-600 font-semibold">
                      {item.startTime} - {item.endTime} hs
                    </div>
                    <div className="text-gray-800 mt-1 font-medium">
                      {item.commission.course.code} ({item.commission.name})
                    </div>
                    {item.commission.teacher && (
                      <div className="text-gray-500 italic mt-0.5">
                        {item.commission.teacher.firstName} {item.commission.teacher.lastName}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-gray-400 text-center py-4">Sin clases</div>
            )}
          </div>
        );
      })}
    </div>
  );
};