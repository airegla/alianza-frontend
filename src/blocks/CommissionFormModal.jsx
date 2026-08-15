/**
 * Nombre: CommissionFormModal.jsx
 * Ruta relativa: frontend/src/blocks/CommissionFormModal.jsx
 * Descripción: Modal para creación/edición de comisiones con layout 2 columnas forzado y secciones.
 */

import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TwoCol, ThreeCol, FormSection } from '../ui/FormLayout';

const DAYS_OPTIONS = [
  { value: 1, label: 'Lunes' }, { value: 2, label: 'Martes' }, { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' }, { value: 5, label: 'Viernes' }, { value: 6, label: 'Sábado' }, { value: 7, label: 'Domingo' },
];

export default function CommissionFormModal({ isOpen, onClose, onSubmit, courses = [], teachers = [], rooms = [], initialData }) {
  const [formData, setFormData] = useState({
    name: '', courseId: '', teacherId: '', roomId: '', dayOfWeek: 1, startTime: '09:00', endTime: '11:00', quota: 30, active: true,
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        courseId: initialData.courseId || initialData.course?.id || '',
        teacherId: initialData.teacherId || initialData.teacher?.id || '',
        roomId: initialData.roomId || initialData.room?.id || '',
        dayOfWeek: Number(initialData.dayOfWeek) || 1,
        startTime: initialData.startTime || '09:00',
        endTime: initialData.endTime || '11:00',
        quota: initialData.quota || 30,
        active: initialData.active!== undefined? initialData.active : true,
      });
    } else {
      setFormData({
        name: '', courseId: courses[0]?.id || '', teacherId: teachers[0]?.id || '', roomId: rooms[0]?.id || '',
        dayOfWeek: 1, startTime: '09:00', endTime: '11:00', quota: 30, active: true,
      });
    }
    setError(null);
  }, [initialData, isOpen, courses, teachers, rooms]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!formData.courseId ||!formData.teacherId ||!formData.roomId) return setError('Completá Curso, Docente y Aula.');
    setSubmitting(true);
    try {
      await onSubmit({
        name: formData.name, courseId: Number(formData.courseId), teacherId: Number(formData.teacherId),
        roomId: Number(formData.roomId), dayOfWeek: Number(formData.dayOfWeek),
        startTime: formData.startTime, endTime: formData.endTime, quota: Number(formData.quota), active: Boolean(formData.active),
      });
      onClose();
    } catch (err) { setError(err.response?.data?.message || err.message || 'Error al guardar'); }
    finally { setSubmitting(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData? `Editar Comisión — ${initialData.name}` : 'Nueva Comisión'} size="lg">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        {error && <div style={{ padding: '10px', background: '#fff1f2', border: '1px solid #fecdd3', color: '#9f1239', borderRadius: '8px', fontWeight: 700 }}>⚠ {error}</div>}

        <FormSection title="Identificación" icon="📚">
          <Input label="Nombre / Identificador" placeholder="Ej: Comisión 1 - Turno Mañana" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value })} required />
        </FormSection>

        <FormSection title="Asignación académica" icon="👨‍🏫">
          <TwoCol>
            <div><label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Curso / Nivel</label>
              <select value={formData.courseId} onChange={(e) => setFormData({...formData, courseId: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} required>
                <option value="">-- Seleccionar Curso --</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
              </select></div>
            <div><label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Profesor</label>
              <select value={formData.teacherId} onChange={(e) => setFormData({...formData, teacherId: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} required>
                <option value="">-- Seleccionar Docente --</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.lastName}, {t.firstName}</option>)}
              </select></div>
          </TwoCol>
          <div style={{ height: '12px' }} />
          <TwoCol>
            <div><label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Aula / Sala</label>
              <select value={formData.roomId} onChange={(e) => setFormData({...formData, roomId: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} required>
                <option value="">-- Seleccionar Aula --</option>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name} (Cap: {r.capacity})</option>)}
              </select></div>
            <div><label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Día de Cursada</label>
              <select value={formData.dayOfWeek} onChange={(e) => setFormData({...formData, dayOfWeek: Number(e.target.value) })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} required>
                {DAYS_OPTIONS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select></div>
          </TwoCol>
        </FormSection>

        <FormSection title="Horario y cupo" icon="⏱">
          <TwoCol>
            <Input label="Hora Inicio" type="time" value={formData.startTime} onChange={(e) => setFormData({...formData, startTime: e.target.value })} required />
            <Input label="Hora Fin" type="time" value={formData.endTime} onChange={(e) => setFormData({...formData, endTime: e.target.value })} required />
          </TwoCol>
          <div style={{ height: '12px' }} />
          <TwoCol>
            <Input label="Cupo Máx." type="number" value={formData.quota} onChange={(e) => setFormData({...formData, quota: e.target.value })} required />
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, cursor: 'pointer', paddingTop: '18px' }}>
              <input type="checkbox" checked={formData.active} onChange={(e) => setFormData({...formData, active: e.target.checked })} style={{ width: '16px', height: '16px' }} />
              Comisión Activa
            </label>
          </TwoCol>
        </FormSection>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" isLoading={submitting}>{initialData? '💾 Guardar Cambios' : '➕ Crear Comisión'}</Button>
        </div>
      </form>
    </Modal>
  );
}