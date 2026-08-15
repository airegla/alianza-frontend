/**
 * Nombre: ReceiptDetailModal.jsx
 * Ruta relativa: frontend/src/blocks/ReceiptDetailModal.jsx
 * Descripción: Comprobante de pago con layout 2 columnas nuevo estilo.
 */

import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { TwoCol, FormSection } from '../ui/FormLayout';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function ReceiptDetailModal({ isOpen, onClose, receipt }) {
  if (!receipt) return null;
  const handlePrint = () => {
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Recibo ${receipt.receiptNumber}</title><style>body{font-family:sans-serif;padding:24px;color:#0f172a} .header{border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:16px} h1{font-size:20px;color:#0284c7;margin:0} table{width:100%;border-collapse:collapse;margin-top:16px;font-size:13px} th,td{border:1px solid #cbd5e1;padding:8px;text-align:left} th{background:#0f172a;color:#38bdf8} .total{font-size:16px;font-weight:bold;text-align:right;margin-top:16px;color:#059669}</style></head><body><div class="header"><h1>ALIANZA FRANCESA</h1><div>Recibo Nº ${receipt.receiptNumber} | ${formatDate(receipt.issueDate)} | ${receipt.paymentMethod}</div></div><table><thead><tr><th>Concepto</th><th style="text-align:right">Monto</th></tr></thead><tbody>${(receipt.items||[]).map(i=>`<tr><td>${i.concept}</td><td style="text-align:right">$${Number(i.finalAmount||0).toFixed(2)}</td></tr>`).join('')}</tbody></table><div class="total">TOTAL: $${Number(receipt.totalAmount||0).toFixed(2)}</div><script>window.onload=()=>window.print()</script></body></html>`);
    w.document.close();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Comprobante Pago - Recibo Nº ${receipt.receiptNumber}`} size="lg">
      <div style={{ display:'flex', flexDirection:'column', gap:'14px', fontSize:'12px' }}>
        <div style={{ background:'#0f172a', color:'#fff', padding:'16px', borderRadius:'12px', display:'flex', flexDirection:'column', gap:'12px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', borderBottom:'1px solid #1e293b', paddingBottom:'10px' }}>
            <div><h4 style={{ margin:0, color:'#38bdf8', fontSize:'14px', fontWeight:800 }}>Alianza Francesa Reconquista</h4><p style={{ margin:'2px 0 0 0', fontSize:'11px', color:'#94a3b8' }}>Comprobante Oficial de Pago</p></div>
            <Badge variant="success" showDot>ABONADO</Badge>
          </div>
          <TwoCol gap={10}>
            <div><strong style={{ color:'#94a3b8', fontSize:'11px' }}>Nº Recibo:</strong> <span style={{ fontFamily:'monospace', color:'#fff', fontWeight:700 }}>{receipt.receiptNumber}</span></div>
            <div><strong style={{ color:'#94a3b8', fontSize:'11px' }}>Fecha:</strong> <span style={{ fontFamily:'monospace', color:'#fff' }}>{formatDate(receipt.issueDate)}</span></div>
            <div><strong style={{ color:'#94a3b8', fontSize:'11px' }}>Forma Pago:</strong> <span style={{ color:'#fff' }}>{receipt.paymentMethod}</span></div>
            <div><strong style={{ color:'#94a3b8', fontSize:'11px' }}>Total:</strong> <span style={{ fontFamily:'monospace', fontWeight:800, color:'#34d399' }}>{formatCurrency(receipt.totalAmount)}</span></div>
          </TwoCol>
        </div>

        <FormSection title="Detalle del Pago" icon="🧾">
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', fontSize:'12px', borderCollapse:'collapse' }}>
              <thead style={{ background:'#0f172a', color:'#38bdf8', fontSize:'11px', textTransform:'uppercase' }}><tr><th style={{ padding:'8px', textAlign:'left' }}>Concepto</th><th style={{ padding:'8px', textAlign:'right' }}>Monto Final</th></tr></thead>
              <tbody>{(receipt.items||[]).map((item, idx)=><tr key={idx} style={{ borderBottom:'1px solid #f1f5f9' }}><td style={{ padding:'8px', fontWeight:600 }}>{item.concept}</td><td style={{ padding:'8px', textAlign:'right', fontFamily:'monospace', fontWeight:700 }}>{formatCurrency(item.finalAmount)}</td></tr>)}</tbody>
            </table>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:'12px', paddingTop:'12px', borderTop:'2px solid #e2e8f0', fontWeight:800 }}><span>Monto Total Abonado:</span><span style={{ fontFamily:'monospace', fontSize:'16px', color:'#059669' }}>{formatCurrency(receipt.totalAmount)}</span></div>
        </FormSection>

        <div style={{ display:'flex', justifyContent:'flex-end', gap:'8px', borderTop:'1px solid #e2e8f0', paddingTop:'12px' }}>
          <Button variant="outline" onClick={onClose}>Cerrar</Button><Button variant="primary" onClick={handlePrint}>🖨 Imprimir</Button>
        </div>
      </div>
    </Modal>
  );
}
