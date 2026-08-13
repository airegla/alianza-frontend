import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export default function CourseFormModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({ code: '', name: '', description: '' });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        code: initialData.code || '',
        name: initialData.name || '',
        description: initialData.description || '',
      });
    } else {
      setFormData({ code: '', name: '', description: '' });
    }
    setError(null);
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar el curso');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Editar Curso' : 'Nuevo Curso'}>
      <form onSubmit={handleSubmit} className="user-form-space">
        {error && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded">{error}</div>}

        <Input
          label="Código del Curso"
          placeholder="Ej: FRA-A1"
          value={formData.code}
          onChange={(e) => setFormData({ ...formData, code: e.target.value })}
          required
        />
        <Input
          label="Nombre del Curso"
          placeholder="Ej: Francés Nivel A1 - Elemental"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        <Input
          label="Descripción"
          placeholder="Detalles del programa de estudio"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary">{initialData ? 'Guardar Cambios' : 'Crear Curso'}</Button>
        </div>
      </form>
    </Modal>
  );
}