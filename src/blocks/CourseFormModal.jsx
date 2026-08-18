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
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Editar Curso' : 'Nuevo Curso'} size="lg">
      <form onSubmit={handleSubmit} className="block-flex-col-gap">
        {error && <div className="modal-alert-error">{error}</div>}

        <FormSection title="Identificación del curso" icon="📖">
          <TwoCol>
            <Input label="Código" placeholder="Ej: FRA-A1" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} required />
            <Input label="Nombre del Curso" placeholder="Ej: Francés Nivel A1 - Elemental" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          </TwoCol>
        </FormSection>

        <FormSection title="Programa" icon="📝">
          <Input label="Descripción" placeholder="Detalles del programa de estudio" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
        </FormSection>

        <div className="block-actions-right">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" isLoading={submitting}>{initialData ? '💾 Guardar Cambios' : '➕ Crear Curso'}</Button>
        </div>
      </form>
    </Modal>
  );
}
