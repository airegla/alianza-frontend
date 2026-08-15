/**
 * Nombre: FormLayout.jsx
 * Ruta relativa: frontend/src/ui/FormLayout.jsx
 * Descripción: Layouts base reutilizables para formularios — TwoCol, ThreeCol, OneLine, FormSection con estilos nativos forzados.
 */

import React from 'react';

export const TwoCol = ({ children, gap = 12 }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: `${gap}px`, width: '100%' }}>
    {children}
  </div>
);

export const ThreeCol = ({ children, gap = 12 }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: `${gap}px`, width: '100%' }}>
    {children}
  </div>
);

export const OneLine = ({ children, gap = 8 }) => (
  <div style={{ display: 'flex', flexDirection: 'row', gap: `${gap}px`, flexWrap: 'nowrap', overflowX: 'auto', paddingBottom: '4px' }}>
    {children}
  </div>
);

export const FormSection = ({ title, icon, children, variant = 'default' }) => {
  const bg = variant === 'muted' ? '#f8fafc' : '#ffffff';
  return (
    <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', background: bg, padding: '14px' }}>
      {title && (
        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#475569', marginBottom: '10px', display: 'flex', gap: '6px', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
          {icon && <span>{icon}</span>}{title}
        </div>
      )}
      {children}
    </div>
  );
};

export default { TwoCol, ThreeCol, OneLine, FormSection };
