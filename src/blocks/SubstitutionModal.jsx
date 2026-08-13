import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export default function SubstitutionModal({ isOpen, onClose, onSubmit, commissions = [], teachers = [] }) {
  const [formData, setFormData] = useState({
    commissionId: '',
    originalTeacherId: '',
    substituteTeacherId: '',
    date: new Date().toISOString().split('T')[0],
    hoursWorked: 2,
    reason: ''
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (commissions.length > 0) {
      setFormData((prev) => ({
        ...prev,
        commissionId: commissions[0].id,
        originalTeacherId: commissions[0].teacherId || ''
      }));
    }
  }, [commissions, isOpen]);

  const handleCommissionChange = (commId) => {
    const selected = commissions.find((c) => c.id === Number(commId));
    setFormData((prev) => ({
      ...prev,
      commissionId: commId,
      originalTeacherId: selected ? selected.teacherId : ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la suplencia');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Registrar Suplencia / Reemplazo Docente">
      <form onSubmit={handleSubmit} className="form-space">
        {error && <div className="error-banner">{error}</div>}

        <div className="input-group">
          <label>Comisión</label>
          <select
            className="select-input"
            value={formData.commissionId}
            onChange={(e) => handleCommissionChange(e.target.value)}
            required
          >
            {commissions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.course?.name} - {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-grid">
          <div className="input-group">
            <label>Docente Titular</label>
            <select
              className="select-input"
              value={formData.originalTeacherId}
              onChange={(e) => setFormData({ ...formData, originalTeacherId: e.target.value })}
              required
            >
              <option value="">Seleccionar Docente Titular</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.lastName}, {t.firstName}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Docente Suplente</label>
            <select
              className="select-input"
              value={formData.substituteTeacherId}
              onChange={(e) => setFormData({ ...formData, substituteTeacherId: e.target.value })}
              required
            >
              <option value="">Seleccionar Suplente</option>
              {teachers
                .filter((t) => t.id !== Number(formData.originalTeacherId))
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.lastName}, {t.firstName}
                  </option>
                ))}
            </select>
          </div>

          <Input
            label="Fecha del Reemplazo"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />

          <Input
            label="Horas a Liquidar"
            type="number"
            step="0.5"
            value={formData.hoursWorked}
            onChange={(e) => setFormData({ ...formData, hoursWorked: e.target.value })}
            required
          />
        </div>

        <Input
          label="Motivo o Observaciones"
          placeholder="Ej: Licencia médica / Capacitación"
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
        />

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary">
            Confirmar Reemplazo
          </Button>
        </div>
      </form>
    </Modal>
  );
}