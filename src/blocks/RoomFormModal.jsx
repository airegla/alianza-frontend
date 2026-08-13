import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export default function RoomFormModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({ name: '', capacity: 20, active: true });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        capacity: initialData.capacity || 20,
        active: initialData.active !== undefined ? initialData.active : true,
      });
    } else {
      setFormData({ name: '', capacity: 20, active: true });
    }
    setError(null);
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar el aula');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Editar Aula' : 'Nueva Aula'}>
      <form onSubmit={handleSubmit} className="user-form-space">
        {error && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded">{error}</div>}

        <Input
          label="Nombre del Aula / Sala"
          placeholder="Ej: Salón Paris"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        <Input
          label="Capacidad Máxima de Asientos"
          type="number"
          value={formData.capacity}
          onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
          required
        />

        <label className="checkbox-row-label">
          <input
            type="checkbox"
            checked={formData.active}
            onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
            className="checkbox-input"
          />
          <span>Aula Habilitada / Disponible</span>
        </label>

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary">{initialData ? 'Guardar Cambios' : 'Crear Aula'}</Button>
        </div>
      </form>
    </Modal>
  );
}