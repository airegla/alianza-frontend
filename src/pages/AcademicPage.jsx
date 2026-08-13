import React, { useState, useEffect } from 'react';
import '../styles/AcademicPage.css';
import {
  getCourses, createCourse, updateCourse, deleteCourse,
  getCommissions, createCommission, updateCommission, deleteCommission,
  getRooms, createRoom, updateRoom, deleteRoom
} from '../api/academicApi';
import { getUsers } from '../api/userApi';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';

import CommissionFormModal from '../blocks/CommissionFormModal';
import CourseFormModal from '../blocks/CourseFormModal';
import RoomFormModal from '../blocks/RoomFormModal';
import DetailViewModal from '../blocks/DetailViewModal';
import EnrollmentBlock from '../blocks/EnrollmentBlock';

const DAYS_MAP = { 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado', 7: 'Domingo' };

export default function AcademicPage() {
  const [activeTab, setActiveTab] = useState('commissions'); // 'commissions' | 'courses' | 'rooms' | 'enrollments'
  const [courses, setCourses] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modales
  const [modalType, setModalType] = useState(null); // 'COMMISSION' | 'COURSE' | 'ROOM' | 'VIEW'
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [coursesRes, commsRes, roomsRes, teachersRes] = await Promise.all([
        getCourses(),
        getCommissions(),
        getRooms(),
        getUsers({ role: 'PROFESOR', limit: 100 })
      ]);

      setCourses(Array.isArray(coursesRes) ? coursesRes : coursesRes?.data || []);
      setCommissions(Array.isArray(commsRes) ? commsRes : commsRes?.data || []);
      setRooms(Array.isArray(roomsRes) ? roomsRes : roomsRes?.data || []);
      setTeachers(teachersRes?.data || (Array.isArray(teachersRes) ? teachersRes : []));
    } catch (err) {
      console.error('Error al cargar datos académicos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreate = () => {
    setSelectedItem(null);
    if (activeTab === 'commissions') setModalType('COMMISSION');
    if (activeTab === 'courses') setModalType('COURSE');
    if (activeTab === 'rooms') setModalType('ROOM');
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    if (activeTab === 'commissions') setModalType('COMMISSION');
    if (activeTab === 'courses') setModalType('COURSE');
    if (activeTab === 'rooms') setModalType('ROOM');
  };

  const handleView = (item) => {
    setSelectedItem(item);
    setModalType('VIEW');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este registro?')) return;
    try {
      if (activeTab === 'commissions') await deleteCommission(id);
      if (activeTab === 'courses') await deleteCourse(id);
      if (activeTab === 'rooms') await deleteRoom(id);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al eliminar el registro');
    }
  };

  const handleCommissionSubmit = async (formData) => {
    if (selectedItem) await updateCommission(selectedItem.id, formData);
    else await createCommission(formData);
    setModalType(null);
    fetchData();
  };

  const handleCourseSubmit = async (formData) => {
    if (selectedItem) await updateCourse(selectedItem.id, formData);
    else await createCourse(formData);
    setModalType(null);
    fetchData();
  };

  const handleRoomSubmit = async (formData) => {
    if (selectedItem) await updateRoom(selectedItem.id, formData);
    else await createRoom(formData);
    setModalType(null);
    fetchData();
  };

  // Columnas de Tablas
  const commissionColumns = [
    { key: 'name', label: 'Comisión' },
    { key: 'course', label: 'Curso', render: (row) => row.course?.name || '-' },
    { key: 'teacher', label: 'Docente', render: (row) => row.teacher ? `${row.teacher.lastName}, ${row.teacher.firstName}` : '-' },
    { key: 'room', label: 'Aula', render: (row) => row.room?.name || '-' },
    { key: 'schedule', label: 'Horario', render: (row) => `${DAYS_MAP[row.dayOfWeek] || ''} ${row.startTime} - ${row.endTime}` },
    { key: 'quota', label: 'Cupo', render: (row) => <Badge variant="info">{row.quota} alumnos</Badge> },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => (
        <div className="actions-cell">
          <Button variant="secondary" size="sm" onClick={() => handleView(row)}>Ver</Button>
          <Button variant="secondary" size="sm" onClick={() => handleEdit(row)}>Editar</Button>
          <Button variant="danger" size="sm" onClick={() => handleDelete(row.id)}>Borrar</Button>
        </div>
      )
    }
  ];

  const courseColumns = [
    { key: 'code', label: 'Código' },
    { key: 'name', label: 'Nombre' },
    { key: 'description', label: 'Descripción' },
    { key: 'commissionsCount', label: 'Comisiones Activas', render: (row) => row.commissions?.length || 0 },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => (
        <div className="actions-cell">
          <Button variant="secondary" size="sm" onClick={() => handleView(row)}>Ver</Button>
          <Button variant="secondary" size="sm" onClick={() => handleEdit(row)}>Editar</Button>
          <Button variant="danger" size="sm" onClick={() => handleDelete(row.id)}>Borrar</Button>
        </div>
      )
    }
  ];

  const roomColumns = [
    { key: 'name', label: 'Nombre Aula' },
    { key: 'capacity', label: 'Capacidad Máxima', render: (row) => `${row.capacity} asientos` },
    { key: 'active', label: 'Estado', render: (row) => <Badge variant={row.active ? 'success' : 'warning'}>{row.active ? 'Disponible' : 'Inactiva'}</Badge> },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => (
        <div className="actions-cell">
          <Button variant="secondary" size="sm" onClick={() => handleView(row)}>Ver</Button>
          <Button variant="secondary" size="sm" onClick={() => handleEdit(row)}>Editar</Button>
          <Button variant="danger" size="sm" onClick={() => handleDelete(row.id)}>Borrar</Button>
        </div>
      )
    }
  ];

  return (
    <div className="academic-page container">
      <div className="page-header">
        <div>
          <h2>Gestión Académica</h2>
          <p className="subtitle">Administración de Cursos, Comisiones, Aulas e Inscripciones de Alumnos</p>
        </div>
        {activeTab !== 'enrollments' && (
          <Button variant="primary" onClick={handleOpenCreate}>
            {activeTab === 'commissions' && '+ Nueva Comisión'}
            {activeTab === 'courses' && '+ Nuevo Curso'}
            {activeTab === 'rooms' && '+ Nueva Aula'}
          </Button>
        )}
      </div>

      {/* Barra de Solapas Homogénea */}
      <div className="academic-tabs-bar">
        <button
          className={`academic-tab-btn ${activeTab === 'commissions' ? 'active' : ''}`}
          onClick={() => setActiveTab('commissions')}
        >
          📚 Comisiones
        </button>
        <button
          className={`academic-tab-btn ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('courses')}
        >
          📖 Cursos
        </button>
        <button
          className={`academic-tab-btn ${activeTab === 'rooms' ? 'active' : ''}`}
          onClick={() => setActiveTab('rooms')}
        >
          🏫 Aulas
        </button>
        <button
          className={`academic-tab-btn ${activeTab === 'enrollments' ? 'active' : ''}`}
          onClick={() => setActiveTab('enrollments')}
        >
          📌 Inscripciones
        </button>
      </div>

      {/* Contenido según Solapa Activa */}
      {activeTab === 'commissions' && <Table columns={commissionColumns} data={commissions} loading={loading} />}
      {activeTab === 'courses' && <Table columns={courseColumns} data={courses} loading={loading} />}
      {activeTab === 'rooms' && <Table columns={roomColumns} data={rooms} loading={loading} />}
      {activeTab === 'enrollments' && <EnrollmentBlock />}

      {/* Modales Flotantes */}
      <CommissionFormModal
        isOpen={modalType === 'COMMISSION'}
        onClose={() => setModalType(null)}
        onSubmit={handleCommissionSubmit}
        courses={courses}
        teachers={teachers}
        rooms={rooms}
        initialData={selectedItem}
      />

      <CourseFormModal
        isOpen={modalType === 'COURSE'}
        onClose={() => setModalType(null)}
        onSubmit={handleCourseSubmit}
        initialData={selectedItem}
      />

      <RoomFormModal
        isOpen={modalType === 'ROOM'}
        onClose={() => setModalType(null)}
        onSubmit={handleRoomSubmit}
        initialData={selectedItem}
      />

      <DetailViewModal
        isOpen={modalType === 'VIEW'}
        onClose={() => setModalType(null)}
        title={`Detalle de ${activeTab === 'commissions' ? 'Comisión' : activeTab === 'courses' ? 'Curso' : 'Aula'}`}
        data={selectedItem}
      />
    </div>
  );
}