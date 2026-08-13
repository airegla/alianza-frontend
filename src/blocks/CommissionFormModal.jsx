import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

const DAYS = [
  { id: 1, label: 'Lunes' },
  { id: 2, label: 'Martes' },
  { id: 3, label: 'Miércoles' },
  { id: 4, label: 'Jueves' },
  { id: 5, label: 'Viernes' },
  { id: 6, label: 'Sábado' }
];

export default function CommissionFormModal({ isOpen, onClose, onSubmit, courses = [], teachers = [], rooms = [], initialData }) {
  const [formData, setFormData] = useState({
    name: '',
    courseId: '',
    teacherId: '',
    roomId: '',
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '10:00',
    quota: 30
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        courseId: initialData.courseId || '',
        teacherId: initialData.teacherId || '',
        roomId: initialData.roomId || '',
        dayOfWeek: initialData.dayOfWeek || 1,
        startTime: initialData.startTime || '08:00',
        endTime: initialData.endTime || '10:00',
        quota: initialData.quota || 30
      });
    } else {
      setFormData({
        name: '',
        courseId: courses[0]?.id || '',
        teacherId: teachers[0]?.id || '',
        roomId: rooms[0]?.id || '',
        dayOfWeek: 1,
        startTime: '08:00',
        endTime: '10:00',
        quota: 30
      });
    }
    setError(null);
  }, [initialData, isOpen, courses, teachers, rooms]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar la comisión');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Editar Comisión' : 'Nueva Comisión'}>
      <form onSubmit={handleSubmit} className="form-space">
        {error && <div className="error-banner">{error}</div>}

        <Input
          label="Nombre de la Comisión"
          placeholder="Ej: Comisión A - Turno Mañana"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />

        <div className="form-grid">
          <div className="input-group">
            <label>Curso</label>
            <select
              className="select-input"
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
              required
            >
              <option value="">Seleccionar Curso</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Docente</label>
            <select
              className="select-input"
              value={formData.teacherId}
              onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
              required
            >
              <option value="">Seleccionar Profesor</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.lastName}, {t.firstName}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Aula</label>
            <select
              className="select-input"
              value={formData.roomId}
              onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
              required
            >
              <option value="">Seleccionar Aula</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>{r.name} (Cap: {r.capacity})</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Día de Cursada</label>
            <select
              className="select-input"
              value={formData.dayOfWeek}
              onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value })}
            >
              {DAYS.map((d) => (
                <option key={d.id} value={d.id}>{d.label}</option>
              ))}
            </select>
          </div>

          <Input
            label="Hora Inicio"
            type="time"
            value={formData.startTime}
            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            required
          />

          <Input
            label="Hora Fin"
            type="time"
            value={formData.endTime}
            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            required
          />

          <Input
            label="Cupo Máximo"
            type="number"
            value={formData.quota}
            onChange={(e) => setFormData({ ...formData, quota: e.target.value })}
            required
          />
        </div>

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary">Guardar Comisión</Button>
        </div>
      </form>
    </Modal>
  );
}