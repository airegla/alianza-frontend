/**
 * Nombre: Modal.jsx
 * Ruta relativa: frontend/src/ui/Modal.jsx
 * Descripción: Modal emergente genérico reutilizable sin estilos inline.
 */

import React, { useEffect } from 'react';

const sizeMap = {
  sm: '420px',
  md: '560px',
  lg: '760px',
  xl: '960px',
};

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
  closeOnOverlayClick = true,
  className = '',
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidth = sizeMap[size] || size;

  return (
    <div
      className="ui-modal-overlay"
      onClick={() => closeOnOverlayClick && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`ui-modal-card ${className}`}
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ui-modal-header">
          <div>
            <h3 className="ui-modal-title">{title}</h3>
            {subtitle && <p className="ui-modal-subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="ui-modal-close-btn"
            onClick={onClose}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <div className="ui-modal-body">{children}</div>

        {footer && <div className="ui-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export default Modal;
