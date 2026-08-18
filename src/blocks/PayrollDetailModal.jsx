/**
 * Nombre: PayrollDetailModal.jsx
 * Ruta relativa: frontend/src/blocks/PayrollDetailModal.jsx
 * Descripción: Modal de detalle de liquidación docente con consolidación dinámica de recaudación y turnos.
 */

import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { TwoCol, FormSection } from '../ui/FormLayout';
import { formatCurrency } from '../utils/formatters';

export default function PayrollDetailModal({ isOpen, onClose, payroll, onApprove, isLoading }) {
  if (!payroll) return null;

  const details = payroll.details || [];
  
  // Consolidación dinámica para asegurar alineación visual constante
  const totalBaseCollected = Number(payroll.baseCollectedAmount || 0) || details.reduce((sum, d) => sum + Number(d.collectedAmount || 0), 0);
  const totalNetLiquidated = Number(payroll.netAmount || 0) || details.reduce((sum, d) => sum + Number(d.subtotal || 0), 0);
  const totalWorkedTurns = details.reduce((sum, d) => sum + Number(d.workedTurns || 0), 0);

  const detailColumns = [
    { 
      key: 'concept', 
      label: 'Concepto / Comisión', 
      render: (d) => <strong>{d.concept || (d.commission ? `${d.commission.course?.name || ''} - ${d.commission.name}` : 'Comisión')}</strong> 
    },
    { 
      key: 'collectedAmount', 
      label: 'Recaudación ($)', 
      align: 'right', 
      render: (d) => <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0369a1' }}>{formatCurrency(Number(d.collectedAmount || 0))}</span> 
    },
    { 
      key: 'percentage', 
      label: '% Apl.', 
      align: 'right', 
      render: (d) => `${Number(d.percentage || 0)}%` 
    },
    { 
      key: 'totalMonthTurns', 
      label: 'Turnos Mes', 
      align: 'center', 
      render: (d) => <span style={{ fontFamily: 'monospace' }}>{Number(d.totalMonthTurns || 0)}</span> 
    },
    { 
      key: 'workedTurns', 
      label: 'Turnos Dict.', 
      align: 'center', 
      render: (d) => <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0284c7' }}>{Number(d.workedTurns || 0)}</span> 
    },
    { 
      key: 'ratePerTurn', 
      label: 'Valor Turno ($)', 
      align: 'right', 
      render: (d) => <span style={{ fontFamily: 'monospace' }}>{formatCurrency(Number(d.ratePerTurn || 0))}</span> 
    },
    { 
      key: 'subtotal', 
      label: 'Subtotal ($)', 
      align: 'right', 
      render: (d) => (
        <strong style={{ fontFamily: 'monospace', color: Number(d.subtotal) < 0 ? '#e11d48' : '#059669' }}>
          {formatCurrency(Number(d.subtotal || 0))}
        </strong>
      ) 
    },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Liquidación #${payroll.id} — ${payroll.teacher?.lastName}, ${payroll.teacher?.firstName}`} size="lg">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        <FormSection title="Resumen General" icon="📄">
          <TwoCol>
            <div>
              <div>Docente: <strong>{payroll.teacher?.lastName}, {payroll.teacher?.firstName}</strong> (DNI: {payroll.teacher?.dni || 'S/D'})</div>
              <div>
                Período: <strong style={{ fontFamily: 'monospace' }}>{String(payroll.periodMonth).padStart(2, '0')}/{payroll.periodYear}</strong> | Turnos Totales Dictados: <strong style={{ color: '#0284c7' }}>{totalWorkedTurns}</strong>
              </div>
              <div style={{ marginTop: '4px' }}>
                Estado: {' '}
                <Badge variant={payroll.status === 'PAID' ? 'success' : payroll.status === 'APPROVED' ? 'info' : 'warning'} showDot>
                  {payroll.status === 'PAID' ? 'PAGADA' : payroll.status === 'APPROVED' ? 'APROBADA' : 'BORRADOR'}
                </Badge>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <div style={{ textAlign: 'right', background: '#f0f9ff', padding: '10px', borderRadius: '8px', border: '1px solid #bae6fd' }}>
                <span style={{ fontSize: '10px', textTransform: 'uppercase', color: '#0369a1', fontWeight: 700 }}>Recaudación Base</span>
                <div style={{ fontSize: '16px', fontWeight: 800, fontFamily: 'monospace', color: '#0284c7' }}>
                  {formatCurrency(totalBaseCollected)}
                </div>
              </div>

              <div style={{ textAlign: 'right', background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '10px', textTransform: 'uppercase', color: '#64748b', fontWeight: 700 }}>Monto Neto Final</span>
                <div style={{ fontSize: '18px', fontWeight: 900, fontFamily: 'monospace', color: '#059669' }}>
                  {formatCurrency(totalNetLiquidated)}
                </div>
              </div>
            </div>
          </TwoCol>
        </FormSection>

        <FormSection title="Desglose por Turnos y Comisión" icon="📊">
          <Table columns={detailColumns} data={details} emptyMessage="Sin conceptos asociados." />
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