import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const ITEM_TYPES = [
  { key: 'MATRICULA', label: 'Matrícula / Inscripción General' },
  { key: 'CUOTA_CURSO', label: 'Cuota Mensual de Curso' },
  { key: 'CUOTA_SOCIO', label: 'Cuota Anual de Socio' },
  { key: 'EXAMEN_DELF', label: 'Derecho a Examen DELF / DALF' },
  { key: 'MATERIAL', label: 'Material de Estudio / Libro' },
];

export default function PriceItemModal({ isOpen, onClose, mode = 'CREATE', initialData, courses = [], onSubmit }) {
  const [formData, setFormData] = useState({
    itemType: 'CUOTA_CURSO',
    courseId: '',
    amount: '',
    effectiveDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        itemType: initialData.itemType || 'CUOTA_CURSO',
        courseId: initialData.courseId || '',
        amount: initialData.amount || '',
        effectiveDate: initialData.effectiveDate ? new Date(initialData.effectiveDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      });
    } else {
      setFormData({
        itemType: 'CUOTA_CURSO',
        courseId: '',
        amount: '',
        effectiveDate: new Date().toISOString().split('T')[0],
      });
    }
  }, [initialData, isOpen]);

  const isView = mode === 'VIEW';

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${mode === 'CREATE' ? 'Crear Nuevo' : mode === 'EDIT' ? 'Editar' : 'Detalle de'} Arancel`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Categoría de Arancel</label>
          <select
            disabled={isView}
            value={formData.itemType}
            onChange={(e) => setFormData({ ...formData, itemType: e.target.value })}
            className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm disabled:bg-slate-100"
            required
          >
            {ITEM_TYPES.map((t) => (
              <option key={t.key} value={t.key}>{t.label}</option>
            ))}
          </select>
        </div>

        {formData.itemType === 'CUOTA_CURSO' && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Curso Específico</label>
            <select
              disabled={isView}
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm disabled:bg-slate-100"
            >
              <option value="">Aplica a todos los cursos...</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
              ))}
            </select>
          </div>
        )}

        <Input
          disabled={isView}
          label="Monto de Lista ($)"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          required
        />

        <Input
          disabled={isView}
          label="Fecha de Vigencia"
          type="date"
          value={formData.effectiveDate}
          onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
          required
        />

        <div className="flex justify-end gap-2 pt-3 border-t">
          <Button type="button" variant="secondary" onClick={onClose}>
            {isView ? 'Cerrar' : 'Cancelar'}
          </Button>
          {!isView && (
            <Button type="submit" variant="primary">
              💾 {mode === 'CREATE' ? 'Crear Precio' : 'Guardar Cambios'}
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}