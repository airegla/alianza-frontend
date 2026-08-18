/**
 * Nombre: StudentCtaCteBlock.jsx
 * Ruta relativa: frontend/src/blocks/StudentCtaCteBlock.jsx
 * Descripción: Cta Cte estudiante con KPIs en 2 columnas nuevo estilo.
 */
import React from 'react';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { TwoCol, FormSection } from '../ui/FormLayout';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function StudentCtaCteBlock({ ctaCteData, receipts=[], loading=false }) {
  const { summary, transactions } = ctaCteData || { summary:{ currentBalance:0, isUpToDate:true }, transactions:[] };
  const isUpToDate = summary?.isUpToDate ?? (summary?.currentBalance <=0);
  const currentBalance = summary?.currentBalance || 0;

  const transactionColumns = [
    { key:'createdAt', label:'Fecha', render:(r)=> <span className="text-mono-subtle">{formatDate(r.createdAt)}</span> },
    { key:'concept', label:'Concepto', render:(r)=> <strong>{r.concept}</strong> },
    { key:'type', label:'Tipo', render:(r)=> <Badge variant={r.type==='DEBIT'? 'warning':'success'} showDot>{r.type==='DEBIT'? 'Cargo':'Pago'}</Badge> },
    { key:'amount', label:'Monto', align:'right', render:(r)=> <span className={r.type==='DEBIT'? 'text-mono-danger':'text-mono-success'}>{r.type==='DEBIT'? '-':'+'}{formatCurrency(r.amount)}</span> },
  ];

  const receiptColumns = [
    { key:'receiptNumber', label:'Nº Recibo', render:(r)=> <span className="text-mono-bold" style={{ color:'#0284c7' }}>{r.receiptNumber}</span> },
    { key:'issueDate', label:'Fecha', render:(r)=> <span className="text-mono-subtle">{formatDate(r.issueDate)}</span> },
    { key:'paymentMethod', label:'Pago', render:(r)=> <Badge variant="info" showDot>{r.paymentMethod}</Badge> },
    { key:'totalAmount', label:'Total', align:'right', render:(r)=> <span className="text-mono-success">{formatCurrency(r.totalAmount)}</span> },
  ];

  return (
    <div className="block-flex-col-gap">
      <TwoCol>
        <div className={isUpToDate ? 'modal-alert-success' : 'modal-alert-error'} style={{ padding:'16px', borderRadius:'12px', display:'flex', flexDirection:'column', gap:'8px' }}>
          <span style={{ fontSize:'10px', fontWeight:700, textTransform:'uppercase' }}>Estado de Cuenta</span>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h3 style={{ margin:0, fontSize:'18px', fontWeight:800 }}>{isUpToDate? 'Al Día':'Saldo Pendiente'}</h3>
            <Badge variant={isUpToDate? 'success':'danger'} showDot>{isUpToDate? 'NORMAL':'IRREGULAR'}</Badge>
          </div>
        </div>

        <div style={{ padding:'16px', borderRadius:'12px', border:'1px solid #e2e8f0', background:'#fff', display:'flex', flexDirection:'column', gap:'8px' }}>
          <span className="modal-field-label" style={{ color:'#64748b' }}>Saldo Actual Deudor</span>
          <div className={currentBalance > 0 ? 'text-mono-danger' : 'text-mono-success'} style={{ fontSize:'22px', fontWeight:900 }}>{formatCurrency(currentBalance)}</div>
        </div>
      </TwoCol>
      <FormSection title="Historial Movimientos Cta Cte" icon="💳"><Table columns={transactionColumns} data={transactions||[]} loading={loading} emptyMessage="No hay movimientos." /></FormSection>
      <FormSection title="Mis Recibos Emitidos" icon="🧾"><Table columns={receiptColumns} data={receipts||[]} loading={loading} emptyMessage="No hay recibos." /></FormSection>
    </div>
  );
}
