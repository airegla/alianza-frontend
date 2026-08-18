/**
 * Nombre: AcademicPage.jsx
 * Ruta relativa: frontend/src/pages/AcademicPage.jsx
 * Descripción: Página principal Módulo Académico con soporte para despliegue de múltiples turnos por comisión.
 */

import React, { useState, useEffect } from 'react';
import { getCourses, createCourse, updateCourse, deleteCourse, getCommissions, createCommission, updateCommission, deleteCommission, getRooms, createRoom, updateRoom, deleteRoom } from '../api/academicApi';
import { getUsers } from '../api/userApi';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { OneLine, FormSection } from '../ui/FormLayout';
import CommissionFormModal from '../blocks/CommissionFormModal';
import CourseFormModal from '../blocks/CourseFormModal';
import RoomFormModal from '../blocks/RoomFormModal';
import DetailViewModal from '../blocks/DetailViewModal';
import EnrollmentBlock from '../blocks/EnrollmentBlock';
import '../styles/AcademicPage.css';

const DAYS_MAP = { 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado', 7: 'Domingo' };

export default function AcademicPage() {
  const [activeTab, setActiveTab] = useState('commissions');
  const [courses, setCourses] = useState([]); 
  const [commissions, setCommissions] = useState([]); 
  const [rooms, setRooms] = useState([]); 
  const [teachers, setTeachers] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [modalType, setModalType] = useState(null); 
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
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchData(); }, []);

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
    if (!window.confirm('¿Eliminar registro?')) return; 
    try { 
      if (activeTab === 'commissions') await deleteCommission(id); 
      if (activeTab === 'courses') await deleteCourse(id); 
      if (activeTab === 'rooms') await deleteRoom(id); 
      fetchData(); 
    } catch (err) { 
      alert(err.response?.data?.message || 'Error al eliminar'); 
    } 
  };

  const handleCommissionSubmit = async (fd) => { 
    if (selectedItem) await updateCommission(selectedItem.id, fd); 
    else await createCommission(fd); 
    setModalType(null); 
    fetchData(); 
  };

  const handleCourseSubmit = async (fd) => { 
    if (selectedItem) await updateCourse(selectedItem.id, fd); 
    else await createCourse(fd); 
    setModalType(null); 
    fetchData(); 
  };

  const handleRoomSubmit = async (fd) => { 
    if (selectedItem) await updateRoom(selectedItem.id, fd); 
    else await createRoom(fd); 
    setModalType(null); 
    fetchData(); 
  };

  const commissionColumns = [
    { key: 'name', label: 'Comisión' },
    { key: 'course', label: 'Curso', render: (row) => row.course?.name || '-' },
    { key: 'teacher', label: 'Docente', render: (row) => row.teacher ? `${row.teacher.lastName}, ${row.teacher.firstName}` : '-' },
    { 
      key: 'schedules', 
      label: 'Turnos y Horarios', 
      render: (row) => {
        const list = row.schedules || [];
        if (list.length === 0) {
          if (row.dayOfWeek && row.startTime) {
            return `${DAYS_MAP[row.dayOfWeek] || ''} ${row.startTime} - ${row.endTime} hs`;
          }
          return <span className="academic-empty-text">Sin turnos</span>;
        }
        return (
          <div className="academic-schedules-list">
            {list.map((sch, idx) => (
              <span key={sch.id || idx}>
                🗓 <strong>{DAYS_MAP[sch.dayOfWeek]}</strong> {sch.startTime} - {sch.endTime} hs
                {sch.room?.name && <span className="text-muted-sm"> ({sch.room.name})</span>}
              </span>
            ))}
          </div>
        );
      } 
    },
    { key: 'quota', label: 'Cupo', render: (row) => <Badge variant="info">{row.quota} alumnos</Badge> },
    { key: 'actions', label: 'Acciones', align: 'right', render: (row) => <div className="academic-actions-cell"><Button variant="outline" size="sm" onClick={() => handleView(row)}>Ver</Button><Button variant="outline" size="sm" onClick={() => handleEdit(row)}>Editar</Button><Button variant="danger" size="sm" onClick={() => handleDelete(row.id)}>Borrar</Button></div> },
  ];

  const courseColumns = [
    { key: 'code', label: 'Código' }, 
    { key: 'name', label: 'Nombre' }, 
    { key: 'description', label: 'Descripción' },
    { key: 'commissionsCount', label: 'Comisiones', render: (row) => <Badge variant="gray">{row.commissions?.length || 0}</Badge> },
    { key: 'actions', label: 'Acciones', align: 'right', render: (row) => <div className="academic-actions-cell"><Button variant="outline" size="sm" onClick={() => handleView(row)}>Ver</Button><Button variant="outline" size="sm" onClick={() => handleEdit(row)}>Editar</Button><Button variant="danger" size="sm" onClick={() => handleDelete(row.id)}>Borrar</Button></div> },
  ];

  const roomColumns = [
    { key: 'name', label: 'Nombre Aula' }, 
    { key: 'capacity', label: 'Capacidad', render: (row) => `${row.capacity} asientos` },
    { key: 'active', label: 'Estado', render: (row) => <Badge variant={row.active ? 'success' : 'warning'} showDot>{row.active ? 'Disponible' : 'Inactiva'}</Badge> },
    { key: 'actions', label: 'Acciones', align: 'right', render: (row) => <div className="academic-actions-cell"><Button variant="outline" size="sm" onClick={() => handleView(row)}>Ver</Button><Button variant="outline" size="sm" onClick={() => handleEdit(row)}>Editar</Button><Button variant="danger" size="sm" onClick={() => handleDelete(row.id)}>Borrar</Button></div> },
  ];

  return (
    <div className="academic-page-container">
      <OneLine>
        <div>
          <h2 className="academic-title">Gestión Académica</h2>
          <p className="academic-subtitle">Cursos, Comisiones, Aulas e Inscripciones</p>
        </div>
        {activeTab !== 'enrollments' && (
          <Button variant="primary" onClick={handleOpenCreate} className="academic-create-btn">
            {activeTab === 'commissions' ? '+ Nueva Comisión' : activeTab === 'courses' ? '+ Nuevo Curso' : '+ Nueva Aula'}
          </Button>
        )}
      </OneLine>

      <OneLine gap={8}>
        {[
          { k: 'commissions', l: '📚 Comisiones' },
          { k: 'courses', l: '📖 Cursos' },
          { k: 'rooms', l: '🏫 Aulas' },
          { k: 'enrollments', l: '📌 Inscripciones' }
        ].map(t => (
          <button 
            key={t.k} 
            onClick={() => setActiveTab(t.k)} 
            className={`academic-tab-chip ${activeTab === t.k ? 'active' : ''}`}
          >
            {t.l}
          </button>
        ))}
      </OneLine>

      {activeTab === 'commissions' && <FormSection title="Comisiones" icon="📚"><Table columns={commissionColumns} data={commissions} loading={loading} /></FormSection>}
      {activeTab === 'courses' && <FormSection title="Cursos" icon="📖"><Table columns={courseColumns} data={courses} loading={loading} /></FormSection>}
      {activeTab === 'rooms' && <FormSection title="Aulas" icon="🏫"><Table columns={roomColumns} data={rooms} loading={loading} /></FormSection>}
      {activeTab === 'enrollments' && <EnrollmentBlock />}

      <CommissionFormModal isOpen={modalType === 'COMMISSION'} onClose={() => setModalType(null)} onSubmit={handleCommissionSubmit} courses={courses} teachers={teachers} rooms={rooms} initialData={selectedItem} />
      <CourseFormModal isOpen={modalType === 'COURSE'} onClose={() => setModalType(null)} onSubmit={handleCourseSubmit} initialData={selectedItem} />
      <RoomFormModal isOpen={modalType === 'ROOM'} onClose={() => setModalType(null)} onSubmit={handleRoomSubmit} initialData={selectedItem} />
      
      <DetailViewModal 
        isOpen={modalType === 'VIEW'} 
        onClose={() => setModalType(null)} 
        title={`Detalle de ${activeTab === 'commissions' ? 'Comisión' : activeTab === 'courses' ? 'Curso' : 'Aula'}`} 
        data={selectedItem} 
        entityType={activeTab}
      />
    </div>
  );
}
