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
      render: (d) => <span className="text-mono-bold-blue">{formatCurrency(Number(d.collectedAmount || 0))}</span>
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
      render: (d) => <span className="text-mono">{Number(d.totalMonthTurns || 0)}</span>
    },
    { 
      key: 'workedTurns', 
      label: 'Turnos Dict.', 
      align: 'center', 
      render: (d) => <span className="text-mono-bold-blue">{Number(d.workedTurns || 0)}</span>
    },
    { 
      key: 'ratePerTurn', 
      label: 'Valor Turno ($)', 
      align: 'right', 
      render: (d) => <span className="text-mono">{formatCurrency(Number(d.ratePerTurn || 0))}</span>
    },
    { 
      key: 'subtotal', 
      label: 'Subtotal ($)', 
      align: 'right', 
      render: (d) => (
        <strong className={Number(d.subtotal) < 0 ? 'text-mono-danger' : 'text-mono-success'}>
          {formatCurrency(Number(d.subtotal || 0))}
        </strong>
      ) 
    },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Liquidación #${payroll.id} — ${payroll.teacher?.lastName}, ${payroll.teacher?.firstName}`} size="lg">
      <div className="block-flex-col-gap">
        <FormSection title="Resumen General" icon="📄">
          <TwoCol>
            <div>
              <div>Docente: <strong>{payroll.teacher?.lastName}, {payroll.teacher?.firstName}</strong> (DNI: {payroll.teacher?.dni || 'S/D'})</div>
              <div>
                Período: <strong className="text-mono">{String(payroll.periodMonth).padStart(2, '0')}/{payroll.periodYear}</strong> | Turnos Totales Dictados: <strong style={{ color: '#0284c7' }}>{totalWorkedTurns}</strong>
              </div>
              <div style={{ marginTop: '4px' }}>
                Estado: {' '}
                <Badge variant={payroll.status === 'PAID' ? 'success' : payroll.status === 'APPROVED' ? 'info' : 'warning'} showDot>
                  {payroll.status === 'PAID' ? 'PAGADA' : payroll.status === 'APPROVED' ? 'APROBADA' : 'BORRADOR'}
                </Badge>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <div className="payroll-kpi-box-blue">
                <span className="payroll-kpi-title-blue">Recaudación Base</span>
                <div className="payroll-kpi-val-blue">
                  {formatCurrency(totalBaseCollected)}
                </div>
              </div>

              <div className="payroll-kpi-box-slate">
                <span className="payroll-kpi-title-slate">Monto Neto Final</span>
                <div className="payroll-kpi-val-green">
                  {formatCurrency(totalNetLiquidated)}
                </div>
              </div>
            </div>
          </TwoCol>
        </FormSection>

        <FormSection title="Desglose por Turnos y Comisión" icon="📊">
          <Table columns={detailColumns} data={details} emptyMessage="Sin conceptos asociados." />
        </FormSection>

        <div className="block-actions-right">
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
