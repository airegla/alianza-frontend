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
      <div className="block-flex-col-gap">
        <div className="commission-detail-card">
          <div className="commission-header-box">
            <div>
              <h4 className="commission-name">{commission.name}</h4>
              <p className="commission-code">
                {commission.course?.code} - {commission.course?.name}
              </p>
            </div>
            <Badge variant={isFull ? 'warning' : 'info'} showDot>Cupo: {students.length}/{commission.quota}</Badge>
          </div>

          <div><strong>👤 Docente Titular:</strong> {commission.teacher ? `${commission.teacher.lastName}, ${commission.teacher.firstName} (${commission.teacher.email})` : 'Sin asignar'}</div>

          <div className="commission-schedules-header">
            <span className="commission-schedules-title">
              Turnos Semanales Asignados ({schedulesList.length})
            </span>
            {schedulesList.length === 0 ? (
              <span className="commission-schedules-empty">Sin turnos configurados</span>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {schedulesList.map((s, idx) => (
                  <div key={s.id || idx} className="commission-schedule-item">
                    <span>🗓 <strong>{DAYS_MAP[s.dayOfWeek]}</strong> ({s.startTime} - {s.endTime} hs)</span>
                    <span className="commission-room-tag">📍 {s.room?.name || commission.room?.name || 'Sin Aula'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <FormSection title={`Alumnos Inscriptos (${students.length})`} icon="👥">
          {students.length === 0 ? (
            <p className="commission-students-empty">
              No hay alumnos inscriptos en esta comisión.
            </p>
          ) : (
            <div className="commission-table-scroll">
              <table className="commission-table">
                <thead>
                  <tr>
                    <th>DNI</th>
                    <th>Nombre</th>
                    <th>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((st) => (
                    <tr key={st.id}>
                      <td className="text-mono-bold">{st.dni}</td>
                      <td style={{ fontWeight: 700 }}>{st.lastName}, {st.firstName}</td>
                      <td className="text-mono-subtle">{st.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </FormSection>

        <div className="block-actions-right">
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
          <Button variant="primary" onClick={() => { onClose(); onEdit(commission); }}>✏ Editar Turnos / Aula</Button>
        </div>
      </div>
    </Modal>
  );
}
