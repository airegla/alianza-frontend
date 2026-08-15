/**
 * Nombre: Table.jsx
 * Ruta relativa: frontend/src/ui/Table.jsx
 * Descripción: Tabla homologada con layout nuevo estilo inline forzado.
 */

import React from 'react';

export const Table = ({ columns=[], data=[], loading=false, emptyMessage='No hay datos disponibles', onRowClick=null, rowKey='id', className='', style={} }) => {
  const getAlign = (align) => align==='center'? { textAlign:'center' } : align==='right'? { textAlign:'right' } : { textAlign:'left' };
  return (
    <div style={{ width:'100%', overflowX:'auto', background:'#fff', border:'1px solid #e2e8f0', borderRadius:'12px', ...style }} className={className}>
      <table style={{ width:'100%', fontSize:'12px', borderCollapse:'collapse' }}>
        <thead style={{ background:'#0f172a', color:'#38bdf8', fontSize:'11px', textTransform:'uppercase' }}>
          <tr>{columns.map((col, idx)=> <th key={idx} style={{ padding:'10px 14px', fontWeight:700, whiteSpace:'nowrap', ...getAlign(col.align) }}>{col.label||col.header}</th>)}</tr>
        </thead>
        <tbody>
          {loading? <tr><td colSpan={columns.length} style={{ padding:'32px', textAlign:'center', color:'#94a3b8' }}><span style={{ display:'inline-flex', alignItems:'center', gap:'8px' }}><span style={{ width:'16px', height:'16px', border:'2px solid #38bdf8', borderTopColor:'transparent', borderRadius:'50%', display:'inline-block', animation:'spin 1s linear infinite' }} />Cargando...</span></td></tr>
          : data && data.length>0? data.map((row, rIdx)=>{ const keyValue=row[rowKey]!==undefined? row[rowKey]:rIdx; return <tr key={keyValue} onClick={()=> onRowClick && onRowClick(row)} style={{ borderBottom:'1px solid #f1f5f9', cursor: onRowClick? 'pointer':'default', transition:'background 0.15s' }} onMouseEnter={(e)=> e.currentTarget.style.background='#f8fafc'} onMouseLeave={(e)=> e.currentTarget.style.background='#fff'}>{columns.map((col, cIdx)=>{ const key=col.key||col.accessor; return <td key={cIdx} style={{ padding:'10px 14px', verticalAlign:'middle', ...getAlign(col.align) }}>{col.render? col.render(row, rIdx) : row[key]}</td>; })}</tr>; })
          : <tr><td colSpan={columns.length} style={{ padding:'24px', textAlign:'center', color:'#94a3b8', fontStyle:'italic' }}>{emptyMessage}</td></tr>}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
