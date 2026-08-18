/**
 * Archivo: frontend/src/blocks/WorkHoursSummaryModal.jsx
 * Descripción: Resumen de carga docente centrado en Turnos como unidad primaria.
 */

import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { TwoCol, ThreeCol } from '../ui/FormLayout';
import { formatCurrency } from '../utils/formatters';

export default function WorkHoursSummaryModal({ isOpen, onClose, workedHours }) {
  if (!isOpen || !workedHours) return null;
  const isEffective = workedHours.rateSource === 'EFFECTIVE';

const totalTurns = workedHours.netTurns ?? 0;
  const regularTurns = workedHours.totalRegularTurns ?? 0;
  const takenTurns = workedHours.totalTakenTurns ?? 0;
  const givenTurns = workedHours.totalGivenTurns ?? 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Resumen Carga por Turnos — ${workedHours.teacher ? `${workedHours.teacher.lastName}, ${workedHours.teacher.firstName}` : 'Docente'}`} size="lg">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        <div style={{ background: '#0f172a', color: '#fff', padding: '16px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #1e293b', paddingBottom: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase' }}>Cómputo por Turno {workedHours.period || 'En Curso'}</span>
            <Badge variant={isEffective ? 'success' : 'info'} showDot>{isEffective ? 'Liquidado' : 'Proyectado'}</Badge>
          </div>
          <TwoCol>
            <div>
              <span style={{ color: '#94a3b8', fontSize: '11px' }}>Turnos Trabajados Netos:</span>
              <div style={{ fontSize: '22px', fontFamily: 'monospace', fontWeight: 800, color: '#38bdf8' }}>{totalTurns} turnos</div>
              <span style={{ fontSize: '11px', color: '#64748b' }}>Equivalente a {workedHours.netHours || totalTurns * 2} hs reloj</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ color: '#94a3b8', fontSize: '11px' }}>Valor Hora Estimado Ponderado:</span>
              <div style={{ fontFamily: 'monospace', fontWeight: 700, color: '#7dd3fc' }}>{formatCurrency(workedHours.hourlyRate || 0)}/hs</div>
              <div style={{ marginTop: '8px', fontWeight: 700, color: '#cbd5e1' }}>{isEffective ? 'Monto Neto Real:' : 'Estimación Haberes:'}</div>
              <div style={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '18px', color: '#34d399' }}>{formatCurrency(workedHours.estimatedTotalAmount || 0)}</div>
            </div>
          </TwoCol>
        </div>

        <ThreeCol>
          <div style={{ padding: '12px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#0369a1' }}>Dictado Titular</span>
            <div style={{ fontSize: '18px', fontFamily: 'monospace', fontWeight: 800, color: '#0284c7' }}>{regularTurns} turnos</div>
            <span style={{ fontSize: '10px', color: '#64748b' }}>Calendario habitual ({regularTurns * 2} hs)</span>
          </div>
          <div style={{ padding: '12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#15803d' }}>Suplencias Tomadas</span>
            <div style={{ fontSize: '18px', fontFamily: 'monospace', fontWeight: 800, color: '#16a34a' }}>+{takenTurns} turnos</div>
            <span style={{ fontSize: '10px', color: '#64748b' }}>Reemplazos a favor ({takenTurns * 2} hs)</span>
          </div>
          <div style={{ padding: '12px', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '12px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#9f1239' }}>Cedidas</span>
            <div style={{ fontSize: '18px', fontFamily: 'monospace', fontWeight: 800, color: '#e11d48' }}>-{givenTurns} turnos</div>
            <span style={{ fontSize: '10px', color: '#64748b' }}>Descuentos ({givenTurns * 2} hs)</span>
          </div>
        </ThreeCol>

        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    </Modal>
  );
}