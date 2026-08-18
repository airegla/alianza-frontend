/**
 * Archivo: frontend/src/blocks/SubstitutionModal.jsx
 * Descripción: Modal de suplencias registrado en turnos completos con referencia horaria.
 */

import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TwoCol, FormSection } from '../ui/FormLayout';

export default function SubstitutionModal({ isOpen, onClose, onSubmit, commissions = [], teachers = [] }) {
  const [formData, setFormData] = useState({
    commissionId: '',
    originalTeacherId: '',
    substituteTeacherId: '',
    date: new Date().toISOString().split('T')[0],
    turnsWorked: 1,
    reason: ''
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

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
    setSubmitting(true);
    const turns = Number(formData.turnsWorked) || 1;
    try {
      await onSubmit({
        ...formData,
        commissionId: Number(formData.commissionId),
        originalTeacherId: Number(formData.originalTeacherId),
        substituteTeacherId: Number(formData.substituteTeacherId),
        turnsWorked: turns,
        hoursWorked: turns * 2
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la suplencia');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Registrar Suplencia / Reemplazo por Turno">
      <form onSubmit={handleSubmit} className="block-flex-col-gap">
        {error && <div className="modal-alert-error">{error}</div>}

        <FormSection title="Comisión y Fecha" icon="📚">
          <select className="modal-select-full" value={formData.commissionId} onChange={(e) => handleCommissionChange(e.target.value)} required>
            {commissions.map((c) => <option key={c.id} value={c.id}>{c.course?.name} - {c.name}</option>)}
          </select>
          <div style={{ height: '8px' }} />
          <Input label="Fecha del Turno Reemplazado" type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
        </FormSection>

        <FormSection title="Docentes Involucrados" icon="👨‍🏫">
          <TwoCol>
            <div>
              <label className="modal-field-label">Docente Titular</label>
              <select className="modal-select-full" value={formData.originalTeacherId} onChange={(e) => setFormData({ ...formData, originalTeacherId: e.target.value })} required>
                <option value="">Seleccionar Titular</option>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.lastName}, {t.firstName}</option>)}
              </select>
            </div>
            <div>
              <label className="modal-field-label">Docente Suplente</label>
              <select className="modal-select-full" value={formData.substituteTeacherId} onChange={(e) => setFormData({ ...formData, substituteTeacherId: e.target.value })} required>
                <option value="">Seleccionar Suplente</option>
                {teachers.filter((t) => t.id !== Number(formData.originalTeacherId)).map((t) => <option key={t.id} value={t.id}>{t.lastName}, {t.firstName}</option>)}
              </select>
            </div>
          </TwoCol>
          <div style={{ height: '12px' }} />
          <TwoCol>
            <div>
              <Input label="Turnos a Liquidar" type="number" min="1" step="1" value={formData.turnsWorked} onChange={(e) => setFormData({ ...formData, turnsWorked: e.target.value })} required />
              <span className="text-mono-subtle" style={{ fontSize: '10px', marginTop: '2px', display: 'block' }}>Equivalente a {(Number(formData.turnsWorked) || 1) * 2} hs reloj</span>
            </div>
            <Input label="Motivo / Observaciones" placeholder="Ej: Licencia médica" value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} />
          </TwoCol>
        </FormSection>

        <div className="block-actions-right">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" isLoading={submitting}>🔄 Confirmar Reemplazo</Button>
        </div>
      </form>
    </Modal>
  );
}
