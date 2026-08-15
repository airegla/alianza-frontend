/**
 * Nombre: DetailViewModal.jsx
 * Ruta relativa: frontend/src/blocks/DetailViewModal.jsx
 * Descripción: Modal de visualización detallada para registros académicos (Comisiones, Cursos, Aulas) con formato legible y relaciones expandidas.
 */

import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { TwoCol, FormSection } from '../ui/FormLayout';

const DAYS_MAP = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};

export default function DetailViewModal({ isOpen, onClose, title, data, entityType }) {
  if (!data) return null;

  // Renderizador específico para COMISIONES
  const renderCommissionDetail = () => {
    const courseName = data.course?.name ? `${data.course.code ? `[${data.course.code}] ` : ''}${data.course.name}` : 'Sin Curso Asignado';
    const teacherName = data.teacher ? `${data.teacher.lastName}, ${data.teacher.firstName}` : 'Sin Docente Asignado';
    const roomName = data.room?.name || 'Sin Aula Asignada';
    const dayName = DAYS_MAP[data.dayOfWeek] || 'Día no especificado';
    const scheduleStr = data.startTime && data.endTime ? `${dayName} de ${data.startTime} a ${data.endTime} hs` : 'Sin Horario Definido';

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

          <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Aula / Espacio</span>
            <strong style={{ fontSize: '13px', color: '#0f172a' }}>{roomName}</strong>
          </div>

          <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Horario de Cursada</span>
            <strong style={{ fontSize: '13px', color: '#0f172a' }}>{scheduleStr}</strong>
          </div>

          <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', display: 'block' }}>Cupo Máximo</span>
              <strong style={{ fontSize: '13px', color: '#0f172a' }}>{data.quota || 0} alumnos</strong>
            </div>
            <Badge variant="info">{data.quota ? `${data.quota} Vacantes` : 'Sin Cupo'}</Badge>
          </div>
        </TwoCol>
      </FormSection>
    );
  };

  // Renderizador específico para CURSOS
  const renderCourseDetail = () => {
    return (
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

        {Array.isArray(data.commissions) && data.commissions.length > 0 && (
          <FormSection title={`Comisiones Asociadas (${data.commissions.length})`} icon="📚">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.commissions.map((comm) => (
                <div key={comm.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                  <strong style={{ color: '#0f172a' }}>{comm.name}</strong>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>
                    {DAYS_MAP[comm.dayOfWeek] || ''} {comm.startTime} - {comm.endTime}
                  </span>
                </div>
              ))}
            </div>
          </FormSection>
        )}
      </div>
    );
  };

  // Renderizador específico para AULAS
  const renderRoomDetail = () => {
    return (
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

          <div style={{ padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Estado Operativo</span>
            <Badge variant={data.active !== false ? 'success' : 'warning'} showDot>
              {data.active !== false ? 'Disponible / Habilitada' : 'Inactiva'}
            </Badge>
          </div>
        </TwoCol>
      </FormSection>
    );
  };

  // Fallback genérico para otros tipos de datos
  const renderGenericDetail = () => {
    const formatKeyLabel = (key) => key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^./, (s) => s.toUpperCase()).trim();
    const entries = Object.entries(data).filter(([k, v]) => !k.toLowerCase().endsWith('id') && k !== 'id' && (typeof v !== 'object' || v === null));

    return (
      <FormSection title="Ficha Técnica" icon="📋">
        <TwoCol gap={10}>
          {entries.map(([key, val]) => (
            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', gap: '8px' }}>
              <strong style={{ color: '#334155', fontSize: '11px', textTransform: 'uppercase' }}>{formatKeyLabel(key)}:</strong>
              <span style={{ fontFamily: 'monospace', background: '#fff', padding: '2px 8px', borderRadius: '6px', border: '1px solid #e2e8f0', fontWeight: 600, maxWidth: '60%', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {val === null || val === undefined || String(val).trim() === '' ? '-' : typeof val === 'boolean' ? (val ? 'Sí' : 'No') : String(val)}
              </span>
            </div>
          ))}
        </TwoCol>
      </FormSection>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'Detalle del Registro'} size="lg">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
        {entityType === 'commissions' && renderCommissionDetail()}
        {entityType === 'courses' && renderCourseDetail()}
        {entityType === 'rooms' && renderRoomDetail()}
        {!['commissions', 'courses', 'rooms'].includes(entityType) && renderGenericDetail()}

        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    </Modal>
  );
}