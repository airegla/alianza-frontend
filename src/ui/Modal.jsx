/**
 * Nombre: Modal.jsx
 * Ruta relativa: frontend/src/ui/Modal.jsx
 * Descripción: Modal Portal con layout nuevo estilo y scroll lock.
 */

import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';

export function Modal({ isOpen, onClose, title, subtitle=null, size='md', children, footer=null, closeOnOverlayClick=true }) {
  useEffect(()=>{ const handleKeyDown=(e)=>{ if(e.key==='Escape' && isOpen) onClose(); }; window.addEventListener('keydown', handleKeyDown); return ()=>window.removeEventListener('keydown', handleKeyDown); }, [isOpen, onClose]);
  useEffect(()=>{ if(isOpen) document.body.style.overflow='hidden'; else document.body.style.overflow='unset'; return ()=>{ document.body.style.overflow='unset'; }; }, [isOpen]);
  if(!isOpen) return null;
  const sizeMap = { sm:{ maxWidth:'480px' }, md:{ maxWidth:'640px' }, lg:{ maxWidth:'860px' }, xl:{ maxWidth:'1100px' }, full:{ maxWidth:'95vw', height:'90vh' } };
  const s = sizeMap[size]||sizeMap.md;
  return ReactDOM.createPortal(
    <div onClick={()=> closeOnOverlayClick && onClose()} style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.6)', backdropFilter:'blur(2px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'16px', zIndex:50 }} role="dialog" aria-modal="true">
      <div onClick={(e)=>e.stopPropagation()} style={{ background:'#fff', borderRadius:'16px', boxShadow:'0 24px 64px rgba(0,0,0,0.3)', width:'100%', ...s, maxHeight:'90vh', display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', padding:'16px 20px', borderBottom:'1px solid #e2e8f0', background:'#f8fafc' }}>
          <div><h3 style={{ margin:0, fontSize:'14px', fontWeight:800, color:'#0f172a' }}>{title}</h3>{subtitle && <p style={{ margin:'4px 0 0 0', fontSize:'12px', color:'#64748b' }}>{subtitle}</p>}</div>
          <button type="button" onClick={onClose} aria-label="Cerrar" style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:'8px', width:'32px', height:'32px', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>✕</button>
        </div>
        <div style={{ padding:'16px 20px', overflowY:'auto', flex:1 }}>{children}</div>
        {footer && <div style={{ padding:'12px 20px', background:'#f8fafc', borderTop:'1px solid #e2e8f0', display:'flex', justifyContent:'flex-end', gap:'8px' }}>{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
