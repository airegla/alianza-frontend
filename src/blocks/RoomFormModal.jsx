/**
 * Nombre: RoomFormModal.jsx
 * Ruta relativa: frontend/src/blocks/RoomFormModal.jsx
 * Descripción: Modal para creación/edición de aulas con layout 2 columnas forzado.
 */

import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TwoCol, FormSection } from '../ui/FormLayout';

export default function RoomFormModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({ name: '', capacity: 20, active: true });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({ name: initialData.name || '', capacity: initialData.capacity || 20, active: initialData.active!== undefined? initialData.active : true });
    } else {
      setFormData({ name: '', capacity: 20, active: true });
    }
    setError(null);
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(null); setSubmitting(true);
    try { await onSubmit({...formData, capacity: Number(formData.capacity) }); } catch (err) { setError(err.response?.data?.message || 'Error al guardar el aula'); }
    finally { setSubmitting(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData? 'Editar Aula' : 'Nueva Aula'}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        {error && <div style={{ padding: '10px', background: '#fff1f2', border: '1px solid #fecdd3', color: '#9f1239', borderRadius: '8px', fontWeight: 700 }}>{error}</div>}

        <FormSection title="Aula / Sala" icon="🏫">
          <TwoCol>
            <Input label="Nombre del Aula" placeholder="Ej: Salón Paris" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value })} required />
            <Input label="Capacidad Máxima" type="number" value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: e.target.value })} required />
          </TwoCol>
          <div style={{ marginTop: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, cursor: 'pointer' }}>
              <input type="checkbox" checked={formData.active} onChange={(e) => setFormData({...formData, active: e.target.checked })} style={{ width: '16px', height: '16px' }} />
              Aula Habilitada / Disponible
            </label>
          </div>
        </FormSection>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" isLoading={submitting}>{initialData? '💾 Guardar Cambios' : '➕ Crear Aula'}</Button>
        </div>
      </form>
    </Modal>
  );
}