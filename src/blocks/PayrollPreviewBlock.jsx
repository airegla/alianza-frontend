import React from 'react';
import { formatCurrency } from '../utils/formatters';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';

export function PayrollPreviewBlock({ previewData, onConfirm, isLoading }) {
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
    <div className="payroll-card space-y-4 border-2 border-sky-200 bg-sky-50/30">
      <div className="flex flex-wrap justify-between items-center border-b border-sky-200 pb-3 gap-2">
        <div>
          <span className="text-xs font-bold uppercase text-sky-700 tracking-wide">Borrador / Previsualización</span>
          <h3 className="text-base font-bold text-slate-900">
            Docente: {previewData.teacher?.lastName}, {previewData.teacher?.firstName}
          </h3>
          <p className="text-xs text-slate-600">
            Período: {String(previewData.periodMonth).padStart(2, '0')}/{previewData.periodYear} — Modalidad:{' '}
            <strong>{previewData.type === 'REGULAR' ? 'Ordinaria (Cobranza Efectiva)' : 'Receso Estival / Invernal'}</strong>
          </p>
        </div>

        <div className="text-right bg-white p-2.5 rounded-lg border border-sky-200 shadow-sm">
          <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Neto a Liquidar</span>
          <div className="text-xl font-mono font-black text-emerald-700">{formatCurrency(previewData.netAmount)}</div>
        </div>
      </div>

      <Table columns={columns} data={previewData.details || []} />

      <div className="flex justify-end gap-2 pt-2 border-t border-sky-200">
        <Button variant="primary" onClick={onConfirm} disabled={isLoading}>
          {isLoading ? 'Guardando...' : '🔒 Aprobar y Emitir Liquidación Definitiva'}
        </Button>
      </div>
    </div>
  );
}

export default PayrollPreviewBlock;