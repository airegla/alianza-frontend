/**
 * Nombre: CommissionFormModal.jsx
 * Ruta relativa: frontend/src/blocks/CommissionFormModal.jsx
 * Descripción: Modal para creación/edición de comisiones con turnos múltiples y protección contra reinicio de estado.
 */

import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TwoCol, FormSection } from '../ui/FormLayout';

const DAYS_OPTIONS = [
  { value: 1, label: 'Lunes' }, { value: 2, label: 'Martes' }, { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' }, { value: 5, label: 'Viernes' }, { value: 6, label: 'Sábado' }, { value: 7, label: 'Domingo' },
];

export default function CommissionFormModal({ isOpen, onClose, onSubmit, courses = [], teachers = [], rooms = [], priceLists = [], initialData }) {
  const [formData, setFormData] = useState({
    name: '', courseId: '', teacherId: '', priceListId: '', quota: 30, active: true,
  });
  const [schedules, setSchedules] = useState([]);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const defaultRoomId = rooms[0]?.id || '';

    if (initialData) {
      setFormData({
        name: initialData.name || '',
        courseId: initialData.courseId || initialData.course?.id || '',
        teacherId: initialData.teacherId || initialData.teacher?.id || '',
        priceListId: initialData.priceListId || initialData.priceList?.id || '',
        quota: initialData.quota || 30,
        active: initialData.active !== undefined ? initialData.active : true,
      });

      if (Array.isArray(initialData.schedules) && initialData.schedules.length > 0) {
        setSchedules(initialData.schedules.map(s => ({
          id: s.id || Math.random(),
          roomId: s.roomId || s.room?.id || defaultRoomId,
          dayOfWeek: Number(s.dayOfWeek) || 1,
          startTime: s.startTime || '09:00',
          endTime: s.endTime || '11:00'
        })));
      } else if (initialData.dayOfWeek && initialData.startTime) {
        setSchedules([{
          id: Math.random(),
          roomId: initialData.roomId || initialData.room?.id || defaultRoomId,
          dayOfWeek: Number(initialData.dayOfWeek) || 1,
          startTime: initialData.startTime || '09:00',
          endTime: initialData.endTime || '11:00'
        }]);
      } else {
        setSchedules([{ id: Math.random(), roomId: defaultRoomId, dayOfWeek: 1, startTime: '09:00', endTime: '11:00' }]);
      }
    } else {
      setFormData({
        name: '', 
        courseId: courses[0]?.id || '', 
        teacherId: teachers[0]?.id || '', 
        priceListId: '', 
        quota: 30, 
        active: true,
      });
      setSchedules([{ id: Math.random(), roomId: defaultRoomId, dayOfWeek: 1, startTime: '09:00', endTime: '11:00' }]);
    }
    setError(null);
  }, [isOpen, initialData]);

  const handleAddSchedule = (e) => {
    if (e) e.preventDefault();
    const defaultRoomId = rooms[0]?.id || '';
    setSchedules(prev => [
      ...prev, 
      { id: Math.random(), roomId: defaultRoomId, dayOfWeek: 1, startTime: '09:00', endTime: '11:00' }
    ]);
  };

  const handleRemoveSchedule = (id) => {
    if (schedules.length <= 1) return setError('La comisión debe tener al menos un turno asignado.');
    setSchedules(prev => prev.filter(s => s.id !== id));
  };

  const handleScheduleChange = (id, field, value) => {
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!formData.courseId || !formData.teacherId) return setError('Completá Curso y Docente.');
    if (schedules.some(s => !s.roomId || !s.startTime || !s.endTime)) return setError('Completá todos los campos de los turnos asignados.');

    setSubmitting(true);
    try {
      await onSubmit({
        name: formData.name,
        courseId: Number(formData.courseId),
        teacherId: Number(formData.teacherId),
        priceListId: formData.priceListId ? Number(formData.priceListId) : null,
        quota: Number(formData.quota),
        active: Boolean(formData.active),
        schedules: schedules.map(s => ({
          roomId: Number(s.roomId),
          dayOfWeek: Number(s.dayOfWeek),
          startTime: s.startTime,
          endTime: s.endTime
        }))
      });
      onClose();
    } catch (err) { setError(err.response?.data?.message || err.message || 'Error al guardar'); }
    finally { setSubmitting(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? `Editar Comisión — ${initialData.name}` : 'Nueva Comisión'} size="lg">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        {error && <div style={{ padding: '10px', background: '#fff1f2', border: '1px solid #fecdd3', color: '#9f1239', borderRadius: '8px', fontWeight: 700 }}>⚠ {error}</div>}

        <FormSection title="Identificación y Arancel" icon="📚">
          <TwoCol>
            <Input label="Nombre / Identificador" placeholder="Ej: Comisión 1 - Turno Mañana" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value })} required />
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Arancel Específico (Opcional)</label>
              <select value={formData.priceListId} onChange={(e) => setFormData({...formData, priceListId: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                <option value="">-- Utilizar Arancel General del Curso --</option>
                {priceLists.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.itemType} {p.course ? `(${p.course.name})` : ''} - ${p.amount}
                  </option>
                ))}
              </select>
            </div>
          </TwoCol>
        </FormSection>

        <FormSection title="Asignación académica" icon="👨‍🏫">
          <TwoCol>
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Curso / Nivel</label>
              <select value={formData.courseId} onChange={(e) => setFormData({...formData, courseId: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} required>
                <option value="">-- Seleccionar Curso --</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Profesor Titular</label>
              <select value={formData.teacherId} onChange={(e) => setFormData({...formData, teacherId: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} required>
                <option value="">-- Seleccionar Docente --</option>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.lastName}, {t.firstName}</option>)}
              </select>
            </div>
          </TwoCol>
        </FormSection>

        <FormSection title="Turnos y Horarios Semanales" icon="⏱">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {schedules.map((sch) => (
              <div key={sch.id} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr 1fr auto', gap: '8px', alignItems: 'end', background: '#f8fafc', padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <label style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>Aula</label>
                  <select value={sch.roomId} onChange={(e) => handleScheduleChange(sch.id, 'roomId', e.target.value)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required>
                    <option value="">-- Seleccionar Aula --</option>
                    {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>Día</label>
                  <select value={sch.dayOfWeek} onChange={(e) => handleScheduleChange(sch.id, 'dayOfWeek', Number(e.target.value))} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required>
                    {DAYS_OPTIONS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>Inicio</label>
                  <input type="time" value={sch.startTime} onChange={(e) => handleScheduleChange(sch.id, 'startTime', e.target.value)} style={{ width: '100%', padding: '5px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
                </div>
                <div>
                  <label style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>Fin</label>
                  <input type="time" value={sch.endTime} onChange={(e) => handleScheduleChange(sch.id, 'endTime', e.target.value)} style={{ width: '100%', padding: '5px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
                </div>
                {schedules.length > 1 && (
                  <Button type="button" variant="danger" size="sm" onClick={() => handleRemoveSchedule(sch.id)}>🗑</Button>
                )}
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={handleAddSchedule} style={{ alignSelf: 'flex-start', marginTop: '4px' }}>➕ Agregar Otro Turno Semanal</Button>
          </div>

          <div style={{ height: '12px' }} />
          <TwoCol>
            <Input label="Cupo Máx. Alumnos" type="number" value={formData.quota} onChange={(e) => setFormData({...formData, quota: e.target.value })} required />
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, cursor: 'pointer', paddingTop: '18px' }}>
              <input type="checkbox" checked={formData.active} onChange={(e) => setFormData({...formData, active: e.target.checked })} style={{ width: '16px', height: '16px' }} />
              Comisión Activa
            </label>
          </TwoCol>
        </FormSection>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" isLoading={submitting}>{initialData ? '💾 Guardar Cambios' : '➕ Crear Comisión'}</Button>
        </div>
      </form>
    </Modal>
  );
}