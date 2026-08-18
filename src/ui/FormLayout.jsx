/**
 * Nombre: FormLayout.jsx
 * Ruta relativa: frontend/src/ui/FormLayout.jsx
 * Descripción: Contenedores estructurales para formularios sin estilos en línea.
 */

import React from 'react';

export function TwoCol({ children, gap = 12, className = '' }) {
  return (
    <div className={`ui-twocol ${className}`} style={{ gap: `${gap}px` }}>
      {children}
    </div>
  );
}

export function ThreeCol({ children, gap = 12, className = '' }) {
  return (
    <div className={`ui-threecol ${className}`} style={{ gap: `${gap}px` }}>
      {children}
    </div>
  );
}

export function OneLine({ children, gap = 12, className = '', style = {} }) {
  return (
    <div className={`ui-oneline ${className}`} style={{ gap: `${gap}px`, ...style }}>
      {children}
    </div>
  );
}

export function FormSection({ title, icon, children, bg = '#fff', className = '' }) {
  return (
    <div className={`ui-form-section ${className}`} style={{ background: bg }}>
      {title && (
        <div className="ui-form-section-header">
          {icon && <span>{icon}</span>}
          <span>{title}</span>
        </div>
      )}
      {children}
    </div>
  );
}
