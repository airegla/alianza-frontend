/* ==========================================================================
   ARCHIVO: frontend/src/ui/Button.jsx
   COMPONENTE BOTÓN ESTÁNDAR Y REUTILIZABLE - ALIANZA FRANCESA
   ========================================================================== */

import React from 'react';

export const Button = ({
  children,
  variant = 'primary', // 'primary' | 'accent' | 'secondary' | 'outline' | 'danger' | 'success' | 'ghost'
  size = 'md',        // 'sm' | 'md' | 'lg'
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) => {
  // Estilo base: Flexbox centrado, padding holgado, texto centrado, relieve sutil y bordes redondeados
  const baseStyle =
    'inline-flex items-center justify-center font-semibold rounded-lg border transition-all duration-150 ease-in-out cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none whitespace-nowrap leading-none tracking-wide text-center box-border';

  // Variantes con cuerpo sólido, contraste y sombreado de profundidad (relieve moderno)
  const variants = {
    // Principal (Oscuro Alianza - Slate 900)
    primary:
      'bg-slate-900 text-white border-slate-900 hover:bg-slate-800 hover:border-slate-800 active:bg-slate-950 shadow-[0_2px_4px_rgba(15,23,42,0.2)]',

    // Acento Azul Marca (Sky 600)
    accent:
      'bg-sky-600 text-white border-sky-600 hover:bg-sky-700 hover:border-sky-700 active:bg-sky-800 shadow-[0_2px_4px_rgba(2,132,199,0.25)]',

    // Secundario (Gris suave con borde definido y cuerpo)
    secondary:
      'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200 hover:border-slate-400 active:bg-slate-300 shadow-[0_1px_2px_rgba(0,0,0,0.08)]',

    // Contorno (Fondo blanco con borde sólido y relieve sutil)
    outline:
      'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 active:bg-slate-100 shadow-[0_1px_2px_rgba(0,0,0,0.06)]',

    // Peligro / Eliminar (Rojo)
    danger:
      'bg-rose-600 text-white border-rose-600 hover:bg-rose-700 hover:border-rose-700 active:bg-rose-800 shadow-[0_2px_4px_rgba(225,29,72,0.2)]',

    // Éxito / Confirmar (Verde)
    success:
      'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 hover:border-emerald-700 active:bg-emerald-800 shadow-[0_2px_4px_rgba(5,150,105,0.2)]',

    // Fantasma / Texto interactivo
    ghost:
      'bg-transparent text-slate-700 border-transparent hover:bg-slate-100 hover:text-slate-900 shadow-none',
  };

  // Tamaños con margen interno (padding) generoso y altura mínima para que el texto respire adentro
  const sizes = {
    sm: 'px-3 py-2 text-xs min-h-[32px] gap-1.5 font-bold',
    md: 'px-4 py-2.5 text-xs min-h-[38px] gap-2 font-bold',
    lg: 'px-5 py-3 text-sm min-h-[44px] gap-2.5 font-bold',
  };

  const variantClass = variants[variant] || variants.primary;
  const sizeClass = sizes[size] || sizes.md;

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${baseStyle} ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;