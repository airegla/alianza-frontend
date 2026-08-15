/**
 * Nombre: Badge.jsx
 * Ruta relativa: frontend/src/ui/Badge.jsx
 * Descripción: Badge primitivo homologado nuevo estilo.
 */

import React from 'react';

export const Badge = ({ children, variant='info', size='md', showDot=false, className='', style={}, ...props }) => {
  const styles = {
    info: { bg:'#f0f9ff', color:'#0369a1', border:'#bae6fd', dot:'#0284c7' },
    success: { bg:'#f0fdf4', color:'#15803d', border:'#bbf7d0', dot:'#16a34a' },
    warning: { bg:'#fefce8', color:'#854d0e', border:'#fde68a', dot:'#ca8a04' },
    danger: { bg:'#fff1f2', color:'#9f1239', border:'#fecdd3', dot:'#e11d48' },
    gray: { bg:'#f8fafc', color:'#334155', border:'#e2e8f0', dot:'#94a3b8' },
    primary: { bg:'#0f172a', color:'#e2e8f0', border:'#1e293b', dot:'#38bdf8' },
    accent: { bg:'#0284c7', color:'#fff', border:'#0284c7', dot:'#fff' },
  };
  const sizes = { sm:{ padding:'2px 8px', fontSize:'10px' }, md:{ padding:'3px 10px', fontSize:'11px' } };
  const v = styles[variant]||styles.info;
  const s = sizes[size]||sizes.md;
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:'6px', fontWeight:700, borderRadius:'999px', border:`1px solid ${v.border}`, background:v.bg, color:v.color, ...s, ...style }} className={className} {...props}>
      {showDot && <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:v.dot, flexShrink:0 }} />}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
