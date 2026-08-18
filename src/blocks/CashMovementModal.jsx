/**
 * Nombre: CashMovementModal.jsx
 * Ruta relativa: frontend/src/blocks/CashMovementModal.jsx
 * Descripción: Modal movimiento caja con layout 2 columnas forzado.
 */
import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TwoCol, FormSection } from '../ui/FormLayout';

export default function CashMovementModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({ type:'EXPENSE', concept:'', amount:'', paymentMethod:'CASH' });
  const [submitting, setSubmitting] = useState(false);
  const handleSubmit = async (e) => { e.preventDefault(); setSubmitting(true); try{ if(onSubmit) await onSubmit(formData); setFormData({ type:'EXPENSE', concept:'', amount:'', paymentMethod:'CASH' }); onClose(); } finally{ setSubmitting(false); } };
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Registrar Movimiento de Caja">
      <form onSubmit={handleSubmit} className="block-flex-col-gap">
        <FormSection title="Movimiento" icon="💰">
          <TwoCol>
            <div><label className="modal-field-label">Tipo</label><select value={formData.type} onChange={(e)=>setFormData({...formData, type:e.target.value})} className="modal-select-full" style={{ fontWeight:700 }}><option value="EXPENSE">🔴 Egreso</option><option value="INCOME">🟢 Ingreso</option><option value="ADJUSTMENT">🟡 Ajuste</option></select></div>
            <div><label className="modal-field-label">Medio de Pago</label><select value={formData.paymentMethod} onChange={(e)=>setFormData({...formData, paymentMethod:e.target.value})} className="modal-select-full"><option value="CASH">Efectivo</option><option value="TRANSFER">Transferencia</option></select></div>
          </TwoCol>
          <div style={{ height:'12px' }} />
          <Input label="Concepto / Motivo" placeholder="Ej: Insumos limpieza" value={formData.concept} onChange={(e)=>setFormData({...formData, concept:e.target.value})} required />
          <div style={{ height:'12px' }} />
          <Input label="Monto ($)" type="number" step="0.01" placeholder="0.00" value={formData.amount} onChange={(e)=>setFormData({...formData, amount:e.target.value})} required />
        </FormSection>
        <div className="block-actions-right">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" isLoading={submitting}>💾 Registrar</Button>
        </div>
      </form>
    </Modal>
  );
}
