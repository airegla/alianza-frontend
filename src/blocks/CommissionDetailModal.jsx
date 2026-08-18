/**
 * Nombre: CommissionDetailModal.jsx
 * Ruta relativa: frontend/src/blocks/CommissionDetailModal.jsx
 * Descripción: Ficha de comisión con detalle dinámico de múltiples turnos semanales.
 */

import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { FormSection } from '../ui/FormLayout';

const DAYS_MAP = { 1:'Lunes', 2:'Martes', 3:'Miércoles', 4:'Jueves', 5:'Viernes', 6:'Sábado', 7:'Domingo' };

export default function CommissionDetailModal({ isOpen, onClose, commission, onEdit }) {
  if (!commission) return null;
  const students = (commission.enrollments || []).map((e) => e.student).filter(Boolean);
  const isFull = students.length >= (commission.quota || 0);
  const schedulesList = commission.schedules || [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Detalle: ${commission.course?.name || 'Comisión'}`} size="lg">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        <div style={{ background: '#0f172a', color: '#fff', padding: '16px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
            <div>
              <h4 style={{ margin: 0, color: '#38bdf8', fontWeight: 800, fontSize: '14px' }}>{commission.name}</h4>
              <p style={{ margin: '2px 0 0 0', fontFamily: 'monospace', fontSize: '11px', color: '#cbd5e1' }}>
                {commission.course?.code} - {commission.course?.name}
              </p>
            </div>
            <Badge variant={isFull ? 'warning' : 'info'} showDot>Cupo: {students.length}/{commission.quota}</Badge>
          </div>

          <div><strong>👤 Docente Titular:</strong> {commission.teacher ? `${commission.teacher.lastName}, ${commission.teacher.firstName} (${commission.teacher.email})` : 'Sin asignar'}</div>

          <div style={{ borderTop: '1px solid #1e293b', paddingTop: '10px' }}>
            <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
              Turnos Semanales Asignados ({schedulesList.length})
            </span>
            {schedulesList.length === 0 ? (
              <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Sin turnos configurados</span>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {schedulesList.map((s, idx) => (
                  <div key={s.id || idx} style={{ background: '#1e293b', padding: '6px 10px', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                    <span>🗓 <strong>{DAYS_MAP[s.dayOfWeek]}</strong> ({s.startTime} - {s.endTime} hs)</span>
                    <span style={{ color: '#7dd3fc' }}>📍 {s.room?.name || commission.room?.name || 'Sin Aula'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <FormSection title={`Alumnos Inscriptos (${students.length})`} icon="👥">
          {students.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', padding: '16px', border: '1px solid #e2e8f0', borderRadius: '10px', background: '#f8fafc' }}>
              No hay alumnos inscriptos en esta comisión.
            </p>
          ) : (
            <div style={{ maxHeight: '220px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
              <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
                <thead style={{ background: '#0f172a', color: '#38bdf8', fontSize: '11px', textTransform: 'uppercase', position: 'sticky', top: 0 }}>
                  <tr>
                    <th style={{ padding: '8px', textAlign: 'left' }}>DNI</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Nombre</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((st) => (
                    <tr key={st.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: 600 }}>{st.dni}</td>
                      <td style={{ padding: '8px', fontWeight: 700 }}>{st.lastName}, {st.firstName}</td>
                      <td style={{ padding: '8px', fontFamily: 'monospace', color: '#64748b' }}>{st.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </FormSection>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
          <Button variant="primary" onClick={() => { onClose(); onEdit(commission); }}>✏ Editar Turnos / Aula</Button>
        </div>
      </div>
    </Modal>
  );
}