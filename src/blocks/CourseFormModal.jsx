/**
 * Nombre: CourseFormModal.jsx
 * Ruta relativa: frontend/src/blocks/CourseFormModal.jsx
 * Descripción: Modal para creación/modificación de cursos con layout 2 columnas forzado.
 */

import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TwoCol, FormSection } from '../ui/FormLayout';

export default function CourseFormModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({ code: '', name: '', description: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({ code: initialData.code || '', name: initialData.name || '', description: initialData.description || '' });
    } else {
      setFormData({ code: '', name: '', description: '' });
    }
    setError(null);
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(null); setSubmitting(true);
    try { await onSubmit(formData); } catch (err) { setError(err.response?.data?.message || 'Error al guardar el curso'); }
    finally { setSubmitting(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData? 'Editar Curso' : 'Nuevo Curso'} size="lg">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        {error && <div style={{ padding: '10px', background: '#fff1f2', border: '1px solid #fecdd3', color: '#9f1239', borderRadius: '8px', fontWeight: 700 }}>{error}</div>}

        <FormSection title="Identificación del curso" icon="📖">
          <TwoCol>
            <Input label="Código" placeholder="Ej: FRA-A1" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value })} required />
            <Input label="Nombre del Curso" placeholder="Ej: Francés Nivel A1 - Elemental" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value })} required />
          </TwoCol>
        </FormSection>

        <FormSection title="Programa" icon="📝">
          <Input label="Descripción" placeholder="Detalles del programa de estudio" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value })} />
        </FormSection>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" isLoading={submitting}>{initialData? '💾 Guardar Cambios' : '➕ Crear Curso'}</Button>
        </div>
      </form>
    </Modal>
  );
}