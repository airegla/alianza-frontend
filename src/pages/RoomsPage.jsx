/**
  * Nombre: RoomsPage.jsx
  * Ruta relativa: frontend/src/pages/RoomsPage.jsx
  * Descripción: Agenda semanal y ocupación de aulas. Edición restringida a ADMIN; PROFESOR en modo solo lectura.
 */

import React, { useState, useEffect } from 'react';
import '../styles/RoomsPage.css';
import { getRooms, getRoomCalendar, getCourses, updateCommission } from '../api/academicApi';
import { getUsers } from '../api/userApi';
import { useAuth } from '../hooks/useAuth';

import WeeklyRoomAgendaBlock from '../blocks/WeeklyRoomAgendaBlock';
import CommissionDetailModal from '../blocks/CommissionDetailModal';
import CommissionFormModal from '../blocks/CommissionFormModal';

export const RoomsPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes('ADMIN');

  const [rooms, setRooms] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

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
      setRooms(Array.isArray(roomsRes)? roomsRes : roomsRes?.data || []);
      setSchedules(Array.isArray(calendarRes)? calendarRes : calendarRes?.data || []);
      setCourses(Array.isArray(coursesRes)? coursesRes : coursesRes?.data || []);
      setTeachers(teachersRes?.data || (Array.isArray(teachersRes)? teachersRes : []));
    } catch (err) {
      console.error('Error al cargar la agenda de salas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSelectCommission = (commission) => {
    setSelectedCommission(commission);
    setIsDetailOpen(true);
  };

  const handleStartEdit = (commission) => {
    if (!isAdmin) return;
    setSelectedCommission(commission);
    setIsDetailOpen(false);
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (formData) => {
    if (!isAdmin ||!selectedCommission) return;
    await updateCommission(selectedCommission.id, formData);
    setIsEditOpen(false);
    fetchData();
  };

  return (
    <div className="rooms-page container">
      <div className="page-header">
        <div>
          <h2>Ocupación de Salas y Horarios</h2>
          <p className="subtitle">
            Grilla semanal de disponibilidad de aulas. Hacé clic sobre cualquier cursada para ver detalle.
            {!isAdmin && ' Modo solo lectura para perfil docente.'}
          </p>
        </div>
      </div>

      {loading? (
        <div className="rooms-loading-state">
          <div className="rooms-spinner"></div>
          <span>Cargando agenda de salas...</span>
        </div>
      ) : (
        <WeeklyRoomAgendaBlock schedules={schedules} rooms={rooms} onSelectCommission={handleSelectCommission} />
      )}

      <CommissionDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        commission={selectedCommission}
        onEdit={isAdmin? handleStartEdit : undefined}
      />

      {isAdmin && (
        <CommissionFormModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          onSubmit={handleEditSubmit}
          courses={courses}
          teachers={teachers}
          rooms={rooms}
          initialData={selectedCommission}
        />
      )}
    </div>
  );
};

export default RoomsPage;