/**
 * Nombre: Input.jsx
 * Ruta relativa: frontend/src/ui/Input.jsx
 * Descripción: Componente Input primitivo y accesible con soporte de labels, asterisco de campo requerido, íconos integrados y mensajes de error o ayuda.
 */

import React from 'react';

export const Input = ({
  label,
  error,
  helperText,
  required = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  disabled = false,
  id,
  ...props
}) => {
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {/* Encabezado con Label y requerido */}
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1 select-none"
        >
          {label}
          {required && <span className="text-rose-600 font-bold">*</span>}
        </label>
      )}

      {/* Contenedor relativo para íconos adjuntos */}
      <div className="relative flex items-center w-full">
        {leftIcon && (
          <div className="absolute left-3 pointer-events-none text-slate-400 flex items-center">
            {leftIcon}
          </div>
        )}

        <input
          id={inputId}
          disabled={disabled}
          required={required}
          className={`w-full bg-white border rounded-lg text-sm text-slate-800 placeholder:text-slate-400 transition-all duration-150 focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed ${
            leftIcon ? 'pl-9' : 'px-3'
          } ${rightIcon ? 'pr-9' : 'px-3'} py-2 ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
              : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/20'
          } ${className}`}
          {...props}
        />

        {rightIcon && (
          <div className="absolute right-3 pointer-events-none text-slate-400 flex items-center">
            {rightIcon}
          </div>
        )}
      </div>

      {/* Mensaje de Error contextual */}
      {error && <span className="text-xs font-semibold text-rose-600">{error}</span>}

      {/* Texto de Ayuda si no hay error */}
      {!error && helperText && <span className="text-xs text-slate-500">{helperText}</span>}
    </div>
  );
};

export default Input;