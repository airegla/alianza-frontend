/**
 * Nombre: PayrollPreviewModal.jsx
 * Ruta relativa: frontend/src/blocks/PayrollPreviewModal.jsx
 * Descripción: Modal emergente de previsualización de liquidación docente con opciones explícitas para guardar como borrador o aprobar.
 */

import React from 'react';
import { formatCurrency } from '../utils/formatters';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { TwoCol, FormSection } from '../ui/FormLayout';

export function PayrollPreviewModal({ isOpen, onClose, previewData, onConfirm, isLoading }) {
  if (!previewData) return null;

  const columns = [
    { 
      key: 'concept', 
      label: 'Concepto / Asignación', 
      render: (r) => <strong>{r.concept}</strong> 
    },
    { 
      key: 'collectedAmount', 
      label: 'Cobrado Real', 
      align: 'right', 
      render: (r) => (r.collectedAmount != null ? <span style={{ fontFamily: 'monospace' }}>{formatCurrency(r.collectedAmount)}</span> : '-') 
    },
    { 
      key: 'percentage', 
      label: '%', 
      align: 'right', 
      render: (r) => (r.percentage != null ? `${r.percentage}%` : '-') 
    },
    { 
      key: 'hours', 
      label: 'Horas', 
      align: 'right', 
      render: (r) => (r.hours != null ? <span style={{ fontFamily: 'monospace' }}>{r.hours} hs</span> : '-') 
    },
    { 
      key: 'subtotal', 
      label: 'Subtotal', 
      align: 'right', 
      render: (r) => (
        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: Number(r.subtotal) < 0 ? '#e11d48' : '#059669' }}>
          {formatCurrency(r.subtotal)}
        </span>
      ) 
    },
  ];

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={`Previsualización — ${previewData.teacher?.lastName}, ${previewData.teacher?.firstName}`} 
      size="lg"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        <FormSection title="Borrador de Liquidación" icon="📋">
          <TwoCol>
            <div>
              Período: <strong style={{ fontFamily: 'monospace' }}>{String(previewData.periodMonth).padStart(2, '0')}/{previewData.periodYear}</strong> | {' '}
              <span>{previewData.type === 'REGULAR' ? 'Ordinaria' : 'Receso'}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              Total Neto: <strong style={{ fontFamily: 'monospace', color: '#059669', fontSize: '15px' }}>{formatCurrency(previewData.netAmount)}</strong>
            </div>
          </TwoCol>
        </FormSection>

        <Table columns={columns} data={previewData.details || []} />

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