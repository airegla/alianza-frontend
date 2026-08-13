import React from 'react';
import { Modal } from '../ui/Modal';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';
import { formatCurrency } from '../utils/formatters';

export function PayrollPreviewModal({ isOpen, onClose, previewData, onConfirm, isLoading }) {
  if (!previewData) return null;

  const columns = [
    { key: 'concept', label: 'Concepto / Asignación', render: (r) => <strong>{r.concept}</strong> },
    {
      key: 'collectedAmount',
      label: 'Cobrado Real ($)',
      render: (r) =>
        r.collectedAmount != null ? (
          <span className="font-mono">{formatCurrency(r.collectedAmount)}</span>
        ) : (
          '-'
        ),
    },
    {
      key: 'percentage',
      label: '% Aplicado',
      render: (r) => (r.percentage != null ? `${r.percentage}%` : '-'),
    },
    {
      key: 'hours',
      label: 'Horas',
      render: (r) => (r.hours != null ? `${r.hours} hs` : '-'),
    },
    {
      key: 'subtotal',
      label: 'Subtotal ($)',
      render: (r) => (
        <span className={`font-mono font-bold ${Number(r.subtotal) < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
          {formatCurrency(r.subtotal)}
        </span>
      ),
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Previsualización de Liquidación — ${previewData.teacher?.lastName}, ${previewData.teacher?.firstName}`}
    >
      <div className="space-y-4 text-slate-800">
        {/* Encabezado del Borrador */}
        <div className="flex flex-wrap justify-between items-center bg-sky-50 p-3 rounded-lg border border-sky-200 gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase text-sky-700 tracking-wide block">Borrador de Liquidación</span>
            <p className="text-xs text-slate-700">
              Período: <strong>{String(previewData.periodMonth).padStart(2, '0')}/{previewData.periodYear}</strong> | Modalidad:{' '}
              <strong>{previewData.type === 'REGULAR' ? 'Ordinaria (Cobranza Efectiva)' : 'Receso Estival / Invernal'}</strong>
            </p>
          </div>

          <div className="text-right bg-white px-3 py-1.5 rounded-md border border-sky-200 shadow-sm">
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Neto a Liquidar</span>
            <div className="text-lg font-mono font-black text-emerald-700">{formatCurrency(previewData.netAmount)}</div>
          </div>
        </div>

        {/* Tabla de Desglose */}
        <Table columns={columns} data={previewData.details || []} />

        {/* Botones de Acción */}
        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={onConfirm} disabled={isLoading}>
            {isLoading ? 'Guardando...' : '🔒 Aprobar y Emitir Liquidación Definitiva'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default PayrollPreviewModal;