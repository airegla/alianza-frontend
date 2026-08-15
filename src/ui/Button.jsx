/**
 * Nombre: Button.jsx
 * Ruta relativa: frontend/src/ui/Button.jsx
 * Descripción: Botón homologado con soporte loading y variantes institucionales - alineado nuevo estilo visual.
 */

import React from 'react';

export const Button = ({
  children,
  variant='primary',
  size='md',
  className='',
  disabled=false,
  isLoading=false,
  leftIcon=null,
  rightIcon=null,
  type='button',
  style={},
  ...props
}) => {
  const baseStyle = 'inline-flex items-center justify-center font-bold rounded-lg border transition-all duration-150 ease-in-out cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap tracking-wide text-center';

  const variants = {
    primary: 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800 shadow-sm',
    accent: 'bg-sky-600 text-white border-sky-600 hover:bg-sky-700 shadow-sm',
    secondary: 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200 shadow-xs',
    outline: 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 hover:border-slate-400 shadow-xs',
    danger: 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700 shadow-sm',
    success: 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 shadow-sm',
    ghost: 'bg-transparent text-slate-700 border-transparent hover:bg-slate-100 shadow-none',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs min-h-[32px] gap-1.5',
    md: 'px-4 py-2 text-xs min-h-[38px] gap-2',
    lg: 'px-5 py-3 text-sm min-h-[44px] gap-2.5',
  };

  const variantClass = variants[variant]||variants.primary;
  const sizeClass = sizes[size]||sizes.md;
  const isDisabled = disabled||isLoading;

  return (
    <button type={type} disabled={isDisabled} className={`${baseStyle} ${variantClass} ${sizeClass} ${className}`} style={style} {...props}>
      {isLoading && <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
      {!isLoading && leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </button>
  );
};

export default Button;
