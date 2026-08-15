/**
 * Nombre: PayrollPreviewBlock.jsx
 * Ruta relativa: frontend/src/blocks/PayrollPreviewBlock.jsx
 * Descripción: Bloque en línea para la previsualización de liquidaciones docentes con opciones para guardar borrador o aprobar.
 */

import React from 'react';
import { formatCurrency } from '../utils/formatters';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';
import { TwoCol } from '../ui/FormLayout';

export function PayrollPreviewBlock({ previewData, onConfirm, isLoading }) {
  if (!previewData) return null;

  const columns = [
    { 
      key: 'concept', 
      label: 'Concepto / Asignación', 
      render: (r) => <strong style={{ color: '#0f172a' }}>{r.concept}</strong> 
    },
    {
      key: 'collectedAmount',
      label: 'Cobrado Real ($)',
      align: 'right',
      render: (r) => (
        r.collectedAmount != null ? (
          <span style={{ fontFamily: 'monospace' }}>{formatCurrency(r.collectedAmount)}</span>
        ) : (
          '-'
        )
      ),
    },
    {
      key: 'percentage',
      label: '% Aplicado',
      align: 'right',
      render: (r) => (r.percentage != null ? <span style={{ fontFamily: 'monospace' }}>{r.percentage}%</span> : '-'),
    },
    {
      key: 'hours',
      label: 'Horas',
      align: 'right',
      render: (r) => (r.hours != null ? <span style={{ fontFamily: 'monospace' }}>{r.hours} hs</span> : '-'),
    },
    {
      key: 'subtotal',
      label: 'Subtotal ($)',
      align: 'right',
      render: (r) => (
        <span style={{ fontFamily: 'monospace', fontWeight: 800, color: Number(r.subtotal) < 0 ? '#e11d48' : '#059669' }}>
          {formatCurrency(r.subtotal)}
        </span>
      ),
    },
  ];

  return (
    <div style={{ border: '2px solid #7dd3fc', background: '#f0f9ff', padding: '16px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <TwoCol>
        <div>
          <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#0369a1', letterSpacing: '0.05em' }}>
            Previsualización de Liquidación
          </span>
          <h3 style={{ margin: '2px 0 0 0', fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
            Docente: {previewData.teacher?.lastName}, {previewData.teacher?.firstName}
          </h3>
          <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: '#475569' }}>
            Período: <strong style={{ fontFamily: 'monospace' }}>{String(previewData.periodMonth).padStart(2, '0')}/{previewData.periodYear}</strong> — Modalidad:{' '}
            <strong>{previewData.type === 'REGULAR' ? 'Ordinaria (Cobranza Efectiva)' : 'Receso (Tarifa por Hora)'}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '10px', border: '1px solid #bae6fd', textAlign: 'right' }}>
            <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Neto</span>
            <div style={{ fontSize: '20px', fontFamily: 'monospace', fontWeight: 900, color: '#059669' }}>
              {formatCurrency(previewData.netAmount)}
            </div>
          </div>
        </div>
      </TwoCol>

      <Table columns={columns} data={previewData.details || []} />

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #bae6fd', paddingTop: '12px' }}>
        <Button variant="outline" onClick={() => onConfirm('DRAFT')} isLoading={isLoading}>
          💾 Guardar como Borrador
        </Button>
        <Button variant="primary" onClick={() => onConfirm('APPROVED')} isLoading={isLoading}>
          ✔ Aprobar Liquidación
        </Button>
      </div>
    </div>
  );
}

export default PayrollPreviewBlock;