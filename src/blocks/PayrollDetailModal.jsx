/**
 * Nombre: PayrollDetailModal.jsx
 * Ruta relativa: frontend/src/blocks/PayrollDetailModal.jsx
 * Descripción: Modal de detalle de liquidación docente con desglose técnico y botón para aprobar borradores.
 */

import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { TwoCol, FormSection } from '../ui/FormLayout';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function PayrollDetailModal({ isOpen, onClose, payroll, onApprove, isLoading }) {
  if (!payroll) return null;

  const detailColumns = [
    { key: 'concept', label: 'Concepto / Ítem', render: (d) => <strong>{d.concept}</strong> },
    { key: 'collectedAmount', label: 'Recaudación ($)', align: 'right', render: (d) => (d.collectedAmount != null ? <span style={{ fontFamily: 'monospace' }}>{formatCurrency(d.collectedAmount)}</span> : '-') },
    { key: 'percentage', label: '% Aplicado', align: 'right', render: (d) => (d.percentage != null ? `${d.percentage}%` : '-') },
    { key: 'hours', label: 'Horas', align: 'right', render: (d) => (d.hours != null ? <span style={{ fontFamily: 'monospace' }}>{d.hours} hs</span> : '-') },
    { key: 'subtotal', label: 'Subtotal ($)', align: 'right', render: (d) => <strong style={{ fontFamily: 'monospace', color: Number(d.subtotal) < 0 ? '#e11d48' : '#059669' }}>{formatCurrency(d.subtotal)}</strong> },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Liquidación #${payroll.id} — ${payroll.teacher?.lastName}, ${payroll.teacher?.firstName}`} size="lg">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        <FormSection title="Resumen General" icon="📄">
          <TwoCol>
            <div>
              <div>Docente: <strong>{payroll.teacher?.lastName}, {payroll.teacher?.firstName}</strong> (DNI: {payroll.teacher?.dni || 'S/D'})</div>
              <div>Período: <strong style={{ fontFamily: 'monospace' }}>{String(payroll.periodMonth).padStart(2, '0')}/{payroll.periodYear}</strong> | Modalidad: <strong>{payroll.type === 'REGULAR' ? 'Ordinaria' : 'Receso'}</strong></div>
              <div style={{ marginTop: '4px' }}>
                Estado: {' '}
                <Badge variant={payroll.status === 'PAID' ? 'success' : payroll.status === 'APPROVED' ? 'info' : 'warning'} showDot>
                  {payroll.status === 'PAID' ? 'PAGADA' : payroll.status === 'APPROVED' ? 'APROBADA' : 'BORRADOR'}
                </Badge>
              </div>
            </div>
            <div style={{ textAlign: 'right', background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '10px', textTransform: 'uppercase', color: '#64748b', fontWeight: 700 }}>Monto Neto Final</span>
              <div style={{ fontSize: '20px', fontWeight: 900, fontFamily: 'monospace', color: '#059669' }}>{formatCurrency(payroll.netAmount)}</div>
            </div>
          </TwoCol>
        </FormSection>

        <FormSection title="Desglose de Conceptos" icon="📊">
          <Table columns={detailColumns} data={payroll.details || []} emptyMessage="Sin conceptos asociados." />
        </FormSection>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
          {payroll.status === 'DRAFT' && onApprove && (
            <Button variant="primary" onClick={() => onApprove(payroll)} isLoading={isLoading}>
              ✔ Aprobar Liquidación
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}