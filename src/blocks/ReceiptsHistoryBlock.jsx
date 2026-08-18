/**
 * Nombre: ReceiptsHistoryBlock.jsx
 * Ruta relativa: frontend/src/blocks/ReceiptsHistoryBlock.jsx
 * Descripción: Histórico de recibos emitidos con reimpresión y función de Anulación/Rollback financiero.
 */

import React, { useState } from 'react';
import { rollbackReceipt } from '../api/financeApi';

export default function ReceiptsHistoryBlock({ receipts = [], onRefresh, onPrintReceipt }) {
  const [loadingId, setLoadingId] = useState(null);
  const [selectedReceiptForRollback, setSelectedReceiptForRollback] = useState(null);

  const handleRollback = async () => {
    if (!selectedReceiptForRollback) return;
    setLoadingId(selectedReceiptForRollback.id);

    try {
      await rollbackReceipt(selectedReceiptForRollback.id);
      alert(`Recibo #${selectedReceiptForRollback.receiptNumber} anulado con éxito. Se reestableció el saldo deudor del alumno y se ajustó la caja.`);
      setSelectedReceiptForRollback(null);
      if (onRefresh) onRefresh();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al realizar el rollback del recibo');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#0f172a' }}>📋 Histórico de Recibos Emitidos</h3>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
              <th style={{ padding: '10px' }}>N° Recibo</th>
              <th style={{ padding: '10px' }}>Fecha</th>
              <th style={{ padding: '10px' }}>Alumno / Usuario</th>
              <th style={{ padding: '10px' }}>Medio Pago</th>
              <th style={{ padding: '10px' }}>Monto Total</th>
              <th style={{ padding: '10px', textAlign: 'center' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {receipts.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
                  No se encontraron recibos emitidos.
                </td>
              </tr>
            ) : (
              receipts.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold', fontFamily: 'monospace' }}>{r.receiptNumber}</td>
                  <td style={{ padding: '10px' }}>{new Date(r.createdAt || r.issueDate).toLocaleDateString()}</td>
                  <td style={{ padding: '10px' }}>{r.user ? `${r.user.lastName}, ${r.user.firstName}` : 'Consumidor Final'}</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                      {r.paymentMethod}
                    </span>
                  </td>
                  <td style={{ padding: '10px', fontWeight: 'bold', color: '#16a34a' }}>
                    ${Number(r.totalAmount).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ padding: '10px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      {/* Reimprimir */}
                      <button
                        onClick={() => onPrintReceipt && onPrintReceipt(r)}
                        style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
                      >
                        🖨️ Imprimir
                      </button>

                      {/* Anular / Rollback */}
                      <button
                        onClick={() => setSelectedReceiptForRollback(r)}
                        disabled={loadingId === r.id}
                        style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
                      >
                        {loadingId === r.id ? '⌛ Revirtiendo...' : '🔄 Rollback'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de Confirmación de Rollback */}
      {selectedReceiptForRollback && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', maxWidth: '450px', width: '90%', border: '1px solid #cbd5e1' }}>
            <h3 style={{ margin: '0 0 12px 0', color: '#b91c1c' }}>⚠️ Confirmar Anulación y Rollback</h3>
            <p style={{ fontSize: '13px', color: '#334155', lineHeight: '1.5' }}>
              ¿Estás seguro de anular el recibo <strong>#{selectedReceiptForRollback.receiptNumber}</strong> por un total de <strong>${selectedReceiptForRollback.totalAmount}</strong>?
            </p>
            <ul style={{ fontSize: '12px', color: '#64748b', paddingLeft: '20px', margin: '10px 0' }}>
              <li>Se cancelará el crédito en la cuenta corriente del alumno (volverá a deber la cuota).</li>
              <li>Se restará el dinero ingresado del arqueo de la caja abierta.</li>
            </ul>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button
                onClick={() => setSelectedReceiptForRollback(null)}
                style={{ background: '#e2e8f0', color: '#475569', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer' }}
              >
                Cancelar
              </button>
              <button
                onClick={handleRollback}
                style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Sí, Anular y Revertir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}