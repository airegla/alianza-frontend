/**
 * Nombre: DetailViewModal.jsx
 * Ruta relativa: frontend/src/blocks/DetailViewModal.jsx
 * Descripción: Modal genérico de detalles adaptado a renderizar listas de turnos asignados en comisiones.
 */

import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { TwoCol, FormSection } from '../ui/FormLayout';

const DAYS_MAP = { 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado', 7: 'Domingo' };

export default function DetailViewModal({ isOpen, onClose, title, data, entityType }) {
  if (!data) return null;

  const renderCommissionDetail = () => {
    const courseName = data.course?.name ? `${data.course.code ? `[${data.course.code}] ` : ''}${data.course.name}` : 'Sin Curso Asignado';
    const teacherName = data.teacher ? `${data.teacher.lastName}, ${data.teacher.firstName}` : 'Sin Docente Asignado';
    const schedulesList = data.schedules || [];

    return (
      <FormSection title="Ficha Técnica de Comisión" icon="📚">
        <TwoCol gap={10}>
          <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Comisión</span>
            <strong style={{ fontSize: '13px', color: '#0f172a' }}>{data.name || '-'}</strong>
          </div>

          <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Curso</span>
            <strong style={{ fontSize: '13px', color: '#0284c7' }}>{courseName}</strong>
          </div>

          <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Docente a Cargo</span>
            <strong style={{ fontSize: '13px', color: '#0f172a' }}>{teacherName}</strong>
          </div>

          <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Cupo Máximo</span>
              <strong style={{ fontSize: '13px', color: '#0f172a' }}>{data.quota || 0} alumnos</strong>
            </div>
            <Badge variant="info">{data.quota ? `${data.quota} Vacantes` : 'Sin Cupo'}</Badge>
          </div>
        </TwoCol>

        <div style={{ marginTop: '12px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block', marginBottom: '6px' }}>
            Turnos y Horarios Semanales ({schedulesList.length})
          </span>
          {schedulesList.length === 0 ? (
            <p style={{ margin: 0, color: '#94a3b8', fontStyle: 'italic', fontSize: '11px' }}>Sin turnos asignados.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {schedulesList.map((sch, i) => (
                <div key={sch.id || i} style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
                  <span>🗓 <strong>{DAYS_MAP[sch.dayOfWeek]}</strong> de {sch.startTime} a {sch.endTime} hs</span>
                  <span style={{ fontWeight: 700, color: '#0284c7' }}>📍 {sch.room?.name || data.room?.name || 'Sin Aula'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </FormSection>
    );
  };

  const renderCourseDetail = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <FormSection title="Detalle del Curso" icon="📖">
        <TwoCol gap={10}>
          <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Código</span>
            <strong style={{ fontFamily: 'monospace', fontSize: '14px', color: '#0f172a' }}>{data.code || '-'}</strong>
          </div>

          <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Nombre del Curso</span>
            <strong style={{ fontSize: '14px', color: '#0284c7' }}>{data.name || '-'}</strong>
          </div>
        </TwoCol>

        <div style={{ marginTop: '10px', padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Descripción / Programa</span>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#334155', lineHeight: 1.5 }}>{data.description || 'Sin descripción ingresada.'}</p>
        </div>
      </FormSection>
    </div>
  );

  const renderRoomDetail = () => (
    <FormSection title="Información de Aula" icon="🏫">
      <TwoCol gap={10}>
        <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Nombre de Aula</span>
          <strong style={{ fontSize: '14px', color: '#0f172a' }}>{data.name || '-'}</strong>
        </div>

        <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Capacidad Físicamente Instalada</span>
          <strong style={{ fontSize: '14px', color: '#059669' }}>{data.capacity || 0} asientos</strong>
        </div>
      </TwoCol>
    </FormSection>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'Detalle del Registro'} size="lg">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        {entityType === 'commissions' && renderCommissionDetail()}
        {entityType === 'courses' && renderCourseDetail()}
        {entityType === 'rooms' && renderRoomDetail()}
        {!['commissions', 'courses', 'rooms'].includes(entityType) && (
          <FormSection title="Ficha Técnica" icon="📋">
            <p style={{ margin: 0, fontStyle: 'italic' }}>Información general registrada.</p>
          </FormSection>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    </Modal>
  );
}