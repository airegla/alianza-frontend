import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export default function CashMovementModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    type: 'EXPENSE', // "INCOME" | "EXPENSE" | "ADJUSTMENT"
    concept: '',
    amount: '',
    paymentMethod: 'CASH',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Registrar Movimiento de Caja">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tipo de Movimiento</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm font-bold"
          >
            <option value="EXPENSE">🔴 Egreso / Gasto de Caja</option>
            <option value="INCOME">🟢 Ingreso Vario / Extra</option>
            <option value="ADJUSTMENT">🟡 Ajuste de Caja</option>
          </select>
        </div>

        <Input
          label="Concepto / Motivo"
          placeholder="Ej: Compra de insumos de limpieza / Ajuste por redondeo"
          value={formData.concept}
          onChange={(e) => setFormData({ ...formData, concept: e.target.value })}
          required
        />

        <Input
          label="Monto ($)"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          required
        />

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Medio de Pago</label>
          <select
            value={formData.paymentMethod}
            onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
            className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm"
          >
            <option value="CASH">Efectivo</option>
            <option value="TRANSFER">Transferencia Bancaria</option>
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary">💾 Registrar Movimiento</Button>
        </div>
      </form>
    </Modal>
  );
}