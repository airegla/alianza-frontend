import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function ReceiptDetailModal({ isOpen, onClose, receipt }) {
  if (!receipt) return null;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Recibo Nº ${receipt.receiptNumber}</title>
          <style>
            body { font-family: sans-serif; padding: 24px; color: #0f172a; }
            .header { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; }
            h1 { font-size: 20px; color: #0284c7; margin: 0; }
            .meta { font-size: 12px; color: #64748b; margin-top: 4px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
            th { background-color: #0f172a; color: #38bdf8; }
            .total { font-size: 16px; font-weight: bold; text-align: right; margin-top: 16px; color: #059669; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>ALIANZA FRANCESA DE RECONQUISTA</h1>
            <div class="meta">Comprobante Oficial de Pago | Recibo Nº: ${receipt.receiptNumber}</div>
            <div class="meta">Fecha de Emisión: ${formatDate(receipt.issueDate)} | Forma de Pago: ${receipt.paymentMethod}</div>
          </div>
          <table>
            <thead>
              <tr><th>Concepto / Detalle</th><th style="text-align: right">Monto Base</th><th style="text-align: right">Monto Final</th></tr>
            </thead>
            <tbody>
              ${(receipt.items || []).map(item => `
                <tr>
                  <td>${item.concept}</td>
                  <td style="text-align: right">$${Number(item.baseAmount).toFixed(2)}</td>
                  <td style="text-align: right">$${Number(item.finalAmount).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="total">TOTAL PAGADO: $${Number(receipt.totalAmount).toFixed(2)}</div>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Comprobante de Pago - Recibo Nº ${receipt.receiptNumber}`}>
      <div className="user-form-space">
        <div className="bg-slate-900 text-white p-4 rounded-lg space-y-2">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-bold text-sky-400 text-base">Alianza Francesa</h4>
              <p className="text-xs text-slate-300">Comprobante Oficial de Pago</p>
            </div>
            <span className="px-2.5 py-1 text-xs font-bold rounded bg-emerald-900 text-emerald-200">
              ABONADO
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs">
            <div><strong>Nº Recibo:</strong> {receipt.receiptNumber}</div>
            <div><strong>Fecha:</strong> {formatDate(receipt.issueDate)}</div>
            <div><strong>Forma de Pago:</strong> {receipt.paymentMethod}</div>
            <div><strong>Total:</strong> {formatCurrency(receipt.totalAmount)}</div>
          </div>
        </div>

        {/* Tabla de Conceptos */}
        <div className="border border-slate-200 rounded p-3 space-y-2 text-xs">
          <h5 className="font-bold text-slate-800 border-b pb-1">Detalle del Pago</h5>
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-500 border-b">
                <th className="pb-1">Concepto</th>
                <th className="pb-1 text-right">Monto</th>
              </tr>
            </thead>
            <tbody>
              {(receipt.items || []).map((item, idx) => (
                <tr key={idx} className="border-b border-slate-100">
                  <td className="py-1 text-slate-800">{item.concept}</td>
                  <td className="py-1 text-right font-mono font-bold">${Number(item.finalAmount).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-between text-slate-900 font-bold text-sm pt-2">
            <span>Monto Total Abonado:</span>
            <span className="text-emerald-700 font-mono">{formatCurrency(receipt.totalAmount)}</span>
          </div>
        </div>

        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>Cerrar</Button>
          <Button variant="primary" onClick={handlePrint}>🖨 Imprimir Comprobante</Button>
        </div>
      </div>
    </Modal>
  );
}