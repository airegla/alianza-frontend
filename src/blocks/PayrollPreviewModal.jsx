/**
 * Archivo: frontend/src/blocks/PayrollPreviewModal.jsx
 * Descripción: Previsualización en Modal con suma acumulada directa de detalles para asegurar cifras sincronizadas.
 */

import React from 'react';
import { formatCurrency } from '../utils/formatters';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { TwoCol, FormSection } from '../ui/FormLayout';

export function PayrollPreviewModal({ isOpen, onClose, previewData, onConfirm, isLoading }) {
  if (!previewData) return null;

  const details = previewData.details || [];
  
  // Totales calculados en tiempo real desde la lista de conceptos
  const totalCollected = Number(previewData.baseCollectedAmount || 0) || details.reduce((sum, d) => sum + Number(d.collectedAmount || 0), 0);
  const totalNet = Number(previewData.netAmount || 0) || details.reduce((sum, d) => sum + Number(d.subtotal || 0), 0);
  const totalTurns = details.reduce((sum, d) => sum + Number(d.workedTurns ?? d.totalTurns ?? 0), 0);

  const columns = [
    { 
      key: 'concept', 
      label: 'Concepto / Comisión', 
      render: (r) => <strong>{r.concept}</strong> 
    },
    { 
      key: 'collectedAmount', 
      label: 'Recaudación ($)', 
      align: 'right', 
      render: (r) => <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0369a1' }}>{formatCurrency(Number(r.collectedAmount || 0))}</span> 
    },
    { 
      key: 'percentage', 
      label: '% Apl.', 
      align: 'right', 
      render: (r) => `${Number(r.percentage || 0)}%` 
    },
    { 
      key: 'workedTurns', 
      label: 'Turnos Dictados', 
      align: 'center', 
      render: (r) => <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0284c7' }}>{Number(r.workedTurns ?? r.totalTurns ?? 0)}</span> 
    },
    { 
      key: 'ratePerTurn', 
      label: 'Valor Turno ($)', 
      align: 'right', 
      render: (r) => <span style={{ fontFamily: 'monospace' }}>{formatCurrency(Number(r.ratePerTurn || 0))}</span> 
    },
    { 
      key: 'subtotal', 
      label: 'Subtotal ($)', 
      align: 'right', 
      render: (r) => (
        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: Number(r.subtotal) < 0 ? '#e11d48' : '#059669' }}>
          {formatCurrency(Number(r.subtotal || 0))}
        </span>
      ) 
    },
  ];

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={`Previsualización Liquidación — ${previewData.teacher?.lastName}, ${previewData.teacher?.firstName}`} 
      size="lg"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        <FormSection title="Borrador de Haberes por Turno" icon="📋">
          <TwoCol>
            <div>
              Período: <strong style={{ fontFamily: 'monospace' }}>{String(previewData.periodMonth).padStart(2, '0')}/{previewData.periodYear}</strong> | {' '}
              <span style={{ fontWeight: 700, color: '#0284c7' }}>{totalTurns} turnos dictados</span>
            </div>
            <div style={{ textAlign: 'right', display: 'flex', gap: '12px', justifyContent: 'flex-end', alignItems: 'center' }}>
              <div>
                Recaudación Total: <strong style={{ fontFamily: 'monospace', color: '#0284c7' }}>{formatCurrency(totalCollected)}</strong>
              </div>
              <div style={{ borderLeft: '1px solid #cbd5e1', paddingLeft: '12px' }}>
                Total Neto: <strong style={{ fontFamily: 'monospace', color: '#059669', fontSize: '16px' }}>{formatCurrency(totalNet)}</strong>
              </div>
            </div>
          </TwoCol>
        </FormSection>

        <Table columns={columns} data={details} emptyMessage="Sin detalles para el período." />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button variant="outline" onClick={() => onConfirm('DRAFT')} isLoading={isLoading}>
            💾 Guardar Borrador
          </Button>
          <Button variant="primary" onClick={() => onConfirm('APPROVED')} isLoading={isLoading}>
            ✔ Aprobar Liquidación
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default PayrollPreviewModal;