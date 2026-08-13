import React, { useState, useMemo } from 'react';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import CashMovementModal from './CashMovementModal';
import { formatCurrency, formatDate } from '../utils/formatters';

const ITEMS_PER_PAGE = 8;

export default function ArqueoBlock({
  cashStatus,
  receipts = [],
  closureHistory = [],
  onNewMovement,
  onCloseCash,
  onUpdateReceiptPayment,
}) {
  const [subTab, setSubTab] = useState('current');
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [closeCashInput, setCloseCashInput] = useState('');

  const [selectedClosure, setSelectedClosure] = useState(null);
  const [closureSearch, setClosureSearch] = useState('');
  const [closureDateFilter, setClosureDateFilter] = useState('');
  const [closurePage, setClosurePage] = useState(1);

  const [receiptSearch, setReceiptSearch] = useState('');
  const [receiptPage, setReceiptPage] = useState(1);
  const [receiptEditModal, setReceiptEditModal] = useState({ isOpen: false, receipt: null, newMethod: 'CASH' });

  const breakdown = cashStatus?.breakdown || {};
  const activeClosureId = cashStatus?.id;
  const activeMovements = cashStatus?.movements || [];

  // CORRECCIÓN: Filtra solo los comprobantes correspondientes a la caja actualmente abierta
  const activeClosureReceipts = useMemo(() => {
    if (!activeClosureId) return [];
    return receipts.filter((r) => {
      const belongsToActiveClosure = r.cashMovements && r.cashMovements.some((cm) => cm.cashClosureId === activeClosureId);
      return belongsToActiveClosure;
    });
  }, [receipts, activeClosureId]);

  const filteredReceipts = useMemo(() => {
    return activeClosureReceipts.filter((r) => {
      return (
        !receiptSearch ||
        r.receiptNumber.toLowerCase().includes(receiptSearch.toLowerCase()) ||
        `${r.user?.lastName || ''} ${r.user?.firstName || ''}`.toLowerCase().includes(receiptSearch.toLowerCase())
      );
    });
  }, [activeClosureReceipts, receiptSearch]);

  const paginatedReceipts = useMemo(() => {
    const start = (receiptPage - 1) * ITEMS_PER_PAGE;
    return filteredReceipts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredReceipts, receiptPage]);

  const totalReceiptPages = Math.ceil(filteredReceipts.length / ITEMS_PER_PAGE) || 1;

  const filteredClosures = useMemo(() => {
    return closureHistory.filter((c) => {
      const matchSearch =
        !closureSearch ||
        (c.notes || '').toLowerCase().includes(closureSearch.toLowerCase()) ||
        `${c.closedBy?.firstName || ''} ${c.closedBy?.lastName || ''}`.toLowerCase().includes(closureSearch.toLowerCase());
      const matchDate = !closureDateFilter || new Date(c.openedAt).toISOString().split('T')[0] === closureDateFilter;
      return matchSearch && matchDate;
    });
  }, [closureHistory, closureSearch, closureDateFilter]);

  const paginatedClosures = useMemo(() => {
    const start = (closurePage - 1) * ITEMS_PER_PAGE;
    return filteredClosures.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredClosures, closurePage]);

  const totalClosurePages = Math.ceil(filteredClosures.length / ITEMS_PER_PAGE) || 1;

  const closureColumns = [
    { key: 'openedAt', label: 'Apertura', render: (row) => formatDate(row.openedAt) },
    { key: 'closedAt', label: 'Cierre', render: (row) => (row.closedAt ? formatDate(row.closedAt) : 'En curso') },
    { key: 'expectedCash', label: 'Esperado ($)', render: (row) => formatCurrency(row.expectedCash) },
    { key: 'actualCash', label: 'Real ($)', render: (row) => formatCurrency(row.actualCash || 0) },
    {
      key: 'cashDifference',
      label: 'Diferencia',
      render: (row) => (
        <span className={Number(row.cashDifference) < 0 ? 'text-rose-600 font-bold' : 'text-emerald-600 font-bold'}>
          {formatCurrency(row.cashDifference || 0)}
        </span>
      ),
    },
    { key: 'status', label: 'Estado', render: (row) => <Badge variant={row.status === 'CLOSED' ? 'gray' : 'success'}>{row.status}</Badge> },
    {
      key: 'actions',
      label: 'Acción',
      render: (row) => (
        <Button size="sm" variant="secondary" onClick={() => setSelectedClosure(row)}>
          👁 Detalle
        </Button>
      ),
    },
  ];

  const pendingReceiptColumns = [
    { key: 'receiptNumber', label: 'Nº Recibo', render: (row) => <strong className="font-mono text-sky-700">{row.receiptNumber}</strong> },
    { key: 'issueDate', label: 'Fecha', render: (row) => formatDate(row.issueDate) },
    { key: 'user', label: 'Cliente', render: (row) => (row.user ? `${row.user.lastName}, ${row.user.firstName}` : '-') },
    { key: 'totalAmount', label: 'Monto ($)', render: (row) => <strong className="font-mono text-emerald-700">{formatCurrency(row.totalAmount)}</strong> },
    { key: 'paymentMethod', label: 'Forma Pago', render: (row) => <Badge variant="info">{row.paymentMethod}</Badge> },
    {
      key: 'actions',
      label: 'Acción',
      render: (row) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setReceiptEditModal({ isOpen: true, receipt: row, newMethod: row.paymentMethod })}
        >
          ✏️ Cambiar Pago
        </Button>
      ),
    },
  ];

  const handleCloseCashSubmit = async () => {
    if (closeCashInput === '' || isNaN(closeCashInput)) {
      return alert('Por favor, ingresá el monto contado en efectivo presente en la caja.');
    }
    if (window.confirm(`¿Confirmás el cierre y arqueo de caja con un saldo real de $${closeCashInput}?`)) {
      await onCloseCash(closeCashInput);
      setCloseCashInput('');
      alert('🔒 ¡Caja arqueada y cerrada correctamente!');
    }
  };

  return (
    <div className="space-y-5">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">💵 Efectivo Esperado</span>
          <div className="kpi-value accent">{formatCurrency(breakdown.CASH || 0)}</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">🏦 Transferencias</span>
          <div className="kpi-value">{formatCurrency(breakdown.TRANSFER || 0)}</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">💳 Débito</span>
          <div className="kpi-value">{formatCurrency(breakdown.DEBIT_CARD || 0)}</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">💳 Crédito</span>
          <div className="kpi-value">{formatCurrency(breakdown.CREDIT_CARD || 0)}</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">🔴 Egresos / Gastos</span>
          <div className="kpi-value text-rose-600">{formatCurrency(breakdown.EXPENSES || 0)}</div>
        </div>
      </div>

      <div className="finance-tabs-bar subtabs">
        <button
          className={`finance-tab-btn ${subTab === 'current' ? 'active' : ''}`}
          onClick={() => setSubTab('current')}
        >
          Caja Activa en Curso
        </button>
        <button
          className={`finance-tab-btn ${subTab === 'pendingReceipts' ? 'active' : ''}`}
          onClick={() => setSubTab('pendingReceipts')}
        >
          Comprobantes de la Caja Activa ({activeClosureReceipts.length})
        </button>
        <button
          className={`finance-tab-btn ${subTab === 'closures' ? 'active' : ''}`}
          onClick={() => setSubTab('closures')}
        >
          Historial de Cajas Cerradas
        </button>
      </div>

      {subTab === 'current' && (
        <div className="finance-card space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Operaciones y Arqueo Diario</h4>
              <span className="text-xs text-slate-500">Sesión iniciada el {formatDate(cashStatus?.openedAt)}</span>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setIsMovementModalOpen(true)}>
              + Ingreso / Egreso / Ajuste
            </Button>
          </div>

          <div className="bg-slate-900 text-white p-4 rounded-lg flex flex-wrap gap-4 items-end justify-between">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-xs font-bold text-sky-400 mb-1">Monto contado real en efectivo ($)</label>
              <input
                type="number"
                placeholder="0.00"
                value={closeCashInput}
                onChange={(e) => setCloseCashInput(e.target.value)}
                className="filter-input w-full font-mono font-bold text-slate-900 text-base"
              />
            </div>
            <Button variant="primary" className="h-10" onClick={handleCloseCashSubmit}>
              🔒 Arquear y Cerrar Caja Diario
            </Button>
          </div>

          <div className="pt-2">
            <h5 className="font-bold text-xs text-slate-700 mb-2">Movimientos del Turno Abierto</h5>
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 font-semibold text-slate-700">
                <tr>
                  <th className="p-2 border-b">Hora</th>
                  <th className="p-2 border-b">Concepto</th>
                  <th className="p-2 border-b">Medio</th>
                  <th className="p-2 border-b text-right">Monto</th>
                </tr>
              </thead>
              <tbody>
                {activeMovements.length > 0 ? (
                  activeMovements.map((m) => (
                    <tr key={m.id} className="border-b hover:bg-slate-50">
                      <td className="p-2 text-slate-500 font-mono">{formatDate(m.createdAt)}</td>
                      <td className="p-2 font-medium">{m.concept}</td>
                      <td className="p-2"><Badge variant="info">{m.paymentMethod}</Badge></td>
                      <td className={`p-2 text-right font-mono font-bold ${m.type === 'EXPENSE' ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {m.type === 'EXPENSE' ? '-' : '+'}{formatCurrency(m.amount)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="p-4 text-center text-slate-400 italic">No hay movimientos registrados en este turno de caja.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'pendingReceipts' && (
        <div className="space-y-3">
          <div className="filter-bar">
            <div className="filter-group">
              <input
                type="text"
                placeholder="🔍 Buscar recibo o cliente de esta caja..."
                value={receiptSearch}
                onChange={(e) => {
                  setReceiptSearch(e.target.value);
                  setReceiptPage(1);
                }}
                className="filter-input w-64"
              />
            </div>
          </div>

          <Table columns={pendingReceiptColumns} data={paginatedReceipts} emptyMessage="No hay comprobantes emitidos en el turno de caja actual." />

          <div className="pagination-container">
            <span>Página {receiptPage} de {totalReceiptPages}</span>
            <div className="pagination-controls">
              <button className="page-btn" disabled={receiptPage === 1} onClick={() => setReceiptPage((p) => p - 1)}>Anterior</button>
              <button className="page-btn" disabled={receiptPage === totalReceiptPages} onClick={() => setReceiptPage((p) => p + 1)}>Siguiente</button>
            </div>
          </div>
        </div>
      )}

      {subTab === 'closures' && (
        <div className="space-y-3">
          <div className="filter-bar">
            <div className="filter-group">
              <input
                type="text"
                placeholder="🔍 Buscar en notas o responsable..."
                value={closureSearch}
                onChange={(e) => {
                  setClosureSearch(e.target.value);
                  setClosurePage(1);
                }}
                className="filter-input"
              />
            </div>
            <div className="filter-group">
              <span>Fecha:</span>
              <input
                type="date"
                value={closureDateFilter}
                onChange={(e) => {
                  setClosureDateFilter(e.target.value);
                  setClosurePage(1);
                }}
                className="filter-input"
              />
            </div>
          </div>

          <Table columns={closureColumns} data={paginatedClosures} />

          <div className="pagination-container">
            <span>Página {closurePage} de {totalClosurePages}</span>
            <div className="pagination-controls">
              <button className="page-btn" disabled={closurePage === 1} onClick={() => setClosurePage((p) => p - 1)}>Anterior</button>
              <button className="page-btn" disabled={closurePage === totalClosurePages} onClick={() => setClosurePage((p) => p + 1)}>Siguiente</button>
            </div>
          </div>
        </div>
      )}

      <Modal isOpen={!!selectedClosure} onClose={() => setSelectedClosure(null)} title="Detalle de Caja Cerrada">
        {selectedClosure && (
          <div className="space-y-3 text-xs">
            <div className="bg-slate-900 text-white p-3 rounded-lg space-y-1">
              <div><strong>Apertura:</strong> {formatDate(selectedClosure.openedAt)}</div>
              <div><strong>Cierre:</strong> {formatDate(selectedClosure.closedAt)}</div>
              <div><strong>Efectivo Esperado:</strong> ${selectedClosure.expectedCash}</div>
              <div><strong>Efectivo Real:</strong> ${selectedClosure.actualCash}</div>
              <div className="text-sky-400"><strong>Diferencia:</strong> ${selectedClosure.cashDifference}</div>
              {selectedClosure.notes && <div className="text-slate-300 italic pt-1">"{selectedClosure.notes}"</div>}
            </div>

            <h5 className="font-bold text-slate-800 pt-2 border-b">Movimientos Asociados</h5>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b text-slate-500 font-bold">
                  <th className="py-1">Concepto</th>
                  <th className="py-1">Medio</th>
                  <th className="py-1 text-right">Monto</th>
                </tr>
              </thead>
              <tbody>
                {(selectedClosure.movements || []).map((m) => (
                  <tr key={m.id} className="border-b">
                    <td className="py-1">{m.concept}</td>
                    <td className="py-1">{m.paymentMethod}</td>
                    <td className="py-1 text-right font-mono font-bold">${m.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={receiptEditModal.isOpen}
        onClose={() => setReceiptEditModal({ isOpen: false, receipt: null, newMethod: 'CASH' })}
        title="Modificar Forma de Pago del Comprobante"
      >
        <div className="space-y-4 text-xs">
          <p>
            Modificar medio de pago para el recibo <strong>{receiptEditModal.receipt?.receiptNumber}</strong>:
          </p>
          <select
            value={receiptEditModal.newMethod}
            onChange={(e) => setReceiptEditModal({ ...receiptEditModal, newMethod: e.target.value })}
            className="filter-select w-full font-bold"
          >
            <option value="CASH">Efectivo</option>
            <option value="TRANSFER">Transferencia Bancaria</option>
            <option value="DEBIT_CARD">Tarjeta de Débito</option>
            <option value="CREDIT_CARD">Tarjeta de Crédito</option>
          </select>

          <div className="flex justify-end gap-2 pt-2 border-t">
            <Button variant="secondary" onClick={() => setReceiptEditModal({ isOpen: false, receipt: null, newMethod: 'CASH' })}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              onClick={async () => {
                await onUpdateReceiptPayment(receiptEditModal.receipt.id, receiptEditModal.newMethod);
                setReceiptEditModal({ isOpen: false, receipt: null, newMethod: 'CASH' });
              }}
            >
              💾 Guardar Cambio
            </Button>
          </div>
        </div>
      </Modal>

      <CashMovementModal isOpen={isMovementModalOpen} onClose={() => setIsMovementModalOpen(false)} onSubmit={onNewMovement} />
    </div>
  );
}