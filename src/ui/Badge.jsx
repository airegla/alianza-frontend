import React from 'react';

export const Badge = ({ children, variant = 'info', className = '' }) => {
  const styles = {
    info: 'bg-sky-50 text-sky-700 border border-sky-200/80',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200/80',
    gray: 'bg-slate-100 text-slate-700 border border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full tracking-wide transition-colors ${styles[variant] || styles.info} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;