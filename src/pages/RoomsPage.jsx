import React, { useState, useEffect } from 'react';
import { getRooms, getRoomCalendar, getCourses, updateCommission } from '../api/academicApi';
import { getUsers } from '../api/userApi';

import WeeklyRoomAgendaBlock from '../blocks/WeeklyRoomAgendaBlock';
import CommissionDetailModal from '../blocks/CommissionDetailModal';
import CommissionFormModal from '../blocks/CommissionFormModal';

export const RoomsPage = () => {
  const [rooms, setRooms] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados de Modales
  const [selectedCommission, setSelectedCommission] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [roomsRes, calendarRes, coursesRes, teachersRes] = await Promise.all([
        getRooms().catch(() => []),
        getRoomCalendar().catch(() => []),
        getCourses().catch(() => []),
        getUsers({ role: 'PROFESOR', limit: 100 }).catch(() => ({ data: [] })),
      ]);

      setRooms(Array.isArray(roomsRes) ? roomsRes : roomsRes?.data || []);
      setSchedules(Array.isArray(calendarRes) ? calendarRes : calendarRes?.data || []);
      setCourses(Array.isArray(coursesRes) ? coursesRes : coursesRes?.data || []);
      setTeachers(teachersRes?.data || (Array.isArray(teachersRes) ? teachersRes : []));
    } catch (err) {
      console.error('Error al cargar la agenda de aulas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectCommission = (commission) => {
    setSelectedCommission(commission);
    setIsDetailOpen(true);
  };

  const handleStartEdit = (commission) => {
    setSelectedCommission(commission);
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (formData) => {
    if (selectedCommission) {
      await updateCommission(selectedCommission.id, formData);
      setIsEditOpen(false);
      fetchData();
    }
  };

  return (
    <div className="rooms-page container">
      {/* Encabezado Principal */}
      <div className="page-header">
        <div>
          <h2>Ocupación de Salas y Horarios</h2>
          <p className="subtitle">
            Grilla semanal de disponibilidad de aulas. Hacé clic sobre cualquier cursada para ver los alumnos e información detallada.
          </p>
        </div>
      </div>

      {/* Contenido Dinámico de la Agenda */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 font-medium">Cargando agenda de salas...</div>
      ) : (
        <WeeklyRoomAgendaBlock
          schedules={schedules}
          rooms={rooms}
          onSelectCommission={handleSelectCommission}
        />
      )}

      {/* Modal de Detalle con Alumnos */}
      <CommissionDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        commission={selectedCommission}
        onEdit={handleStartEdit}
      />

      {/* Modal para Editar Horario / Aula */}
      <CommissionFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleEditSubmit}
        courses={courses}
        teachers={teachers}
        rooms={rooms}
        initialData={selectedCommission}
      />
    </div>
  );
};

export default RoomsPage;