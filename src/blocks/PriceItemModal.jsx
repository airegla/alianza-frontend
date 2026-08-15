/**
 * Nombre: PriceItemModal.jsx
 * Ruta relativa: frontend/src/blocks/PriceItemModal.jsx
 * Descripción: Modal para creación, edición y detalle de aranceles con mapeo estandarizado de tipos de precio de BD.
 */

import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TwoCol, FormSection } from '../ui/FormLayout';

export const ITEM_TYPES = [
  { key: 'ENROLLMENT_FEE', label: 'Matrícula / Inscripción General' },
  { key: 'COURSE_MONTHLY', label: 'Cuota Mensual de Curso' },
  { key: 'MEMBER_ANNUAL_FEE', label: 'Cuota Anual de Socio' },
  { key: 'SPECIAL_WORKSHOP', label: 'Taller / Evento Especial' },
  { key: 'EXAMEN_DELF', label: 'Derecho Examen DELF / DALF' },
  { key: 'MATERIAL', label: 'Material de Estudio / Libro' },
];

export const ITEM_TYPE_MAP = {
  ENROLLMENT_FEE: 'Matrícula / Inscripción General',
  MATRICULA: 'Matrícula / Inscripción General',
  COURSE_MONTHLY: 'Cuota Mensual de Curso',
  CUOTA_CURSO: 'Cuota Mensual de Curso',
  MEMBER_ANNUAL_FEE: 'Cuota Anual de Socio',
  CUOTA_SOCIO: 'Cuota Anual de Socio',
  SPECIAL_WORKSHOP: 'Taller / Evento Especial',
  EXAMEN_DELF: 'Derecho Examen DELF / DALF',
  MATERIAL: 'Material de Estudio / Libro',
};

export default function PriceItemModal({ isOpen, onClose, mode = 'CREATE', initialData, courses = [], onSubmit }) {
  const [formData, setFormData] = useState({
    itemType: 'COURSE_MONTHLY',
    courseId: '',
    amount: '',
    effectiveDate: new Date().toISOString().split('T')[0],
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      let rawType = initialData.itemType || 'COURSE_MONTHLY';
      if (rawType === 'CUOTA_CURSO') rawType = 'COURSE_MONTHLY';
      if (rawType === 'MATRICULA') rawType = 'ENROLLMENT_FEE';
      if (rawType === 'CUOTA_SOCIO') rawType = 'MEMBER_ANNUAL_FEE';

      setFormData({
        itemType: rawType,
        courseId: initialData.courseId || '',
        amount: initialData.amount || '',
        effectiveDate: initialData.effectiveDate
          ? new Date(initialData.effectiveDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
      });
    } else {
      setFormData({
        itemType: 'COURSE_MONTHLY',
        courseId: '',
        amount: '',
        effectiveDate: new Date().toISOString().split('T')[0],
      });
    }
  }, [initialData, isOpen]);

  const isView = mode === 'VIEW';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (onSubmit) await onSubmit(formData);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${mode === 'CREATE' ? 'Crear Nuevo' : mode === 'EDIT' ? 'Editar' : 'Detalle de'} Arancel`} size="md">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        <FormSection title="Arancel" icon="🏷">
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Categoría</label>
            <select
              disabled={isView}
              value={formData.itemType}
              onChange={(e) => setFormData({ ...formData, itemType: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 600, background: isView ? '#f1f5f9' : '#fff' }}
              required
            >
              {ITEM_TYPES.map((t) => (
                <option key={t.key} value={t.key}>{t.label}</option>
              ))}
            </select>
          </div>

          {(formData.itemType === 'COURSE_MONTHLY' || formData.itemType === 'CUOTA_CURSO') && (
            <div style={{ marginTop: '12px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Curso Específico</label>
              <select
                disabled={isView}
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', background: isView ? '#f1f5f9' : '#fff' }}
              >
                <option value="">Aplica a todos los cursos...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                ))}
              </select>
            </div>
          )}

          <div style={{ height: '12px' }} />

          <TwoCol>
            <Input
              disabled={isView}
              label="Monto Lista ($)"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
            <Input
              disabled={isView}
              label="Fecha Vigencia"
              type="date"
              value={formData.effectiveDate}
              onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
              required
            />
          </TwoCol>
        </FormSection>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button type="button" variant="outline" onClick={onClose}>{isView ? 'Cerrar' : 'Cancelar'}</Button>
          {!isView && (
            <Button type="submit" variant="primary" isLoading={submitting}>
              💾 {mode === 'CREATE' ? 'Crear Precio' : 'Guardar Cambios'}
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}