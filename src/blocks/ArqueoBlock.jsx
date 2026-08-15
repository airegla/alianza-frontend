/**
 * Nombre: ArqueoBlock.jsx
 * Ruta relativa: frontend/src/blocks/ArqueoBlock.jsx
 * Descripción: Arqueo y cierre diario con KPIs, buscador y paginador en movimientos del turno e historial de cierres.
 */

import React, { useState, useMemo } from 'react';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import CashMovementModal from './CashMovementModal';
import { TwoCol, ThreeCol, OneLine, FormSection } from '../ui/FormLayout';
import { formatCurrency, formatDate } from '../utils/formatters';

const ITEMS_PER_PAGE = 8;

export default function ArqueoBlock({ cashStatus, receipts = [], closureHistory = [], onNewMovement, onCloseCash, onUpdateReceiptPayment }) {
  const [subTab, setSubTab] = useState('current');
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [closeCashInput, setCloseCashInput] = useState('');
  const [isClosingCash, setIsClosingCash] = useState(false);
  const [selectedClosure, setSelectedClosure] = useState(null);

  // Estados de Búsqueda y Paginación
  const [movementSearch, setMovementSearch] = useState('');
  const [movementPage, setMovementPage] = useState(1);

  const [closureSearch, setClosureSearch] = useState('');
  const [closureDateFilter, setClosureDateFilter] = useState('');
  const [closurePage, setClosurePage] = useState(1);

  const [receiptSearch, setReceiptSearch] = useState('');
  const [receiptPage, setReceiptPage] = useState(1);

  const [receiptEditModal, setReceiptEditModal] = useState({ isOpen: false, receipt: null, newMethod: 'CASH' });

  const breakdown = cashStatus?.breakdown || {};
  const activeClosureId = cashStatus?.id;
  const activeMovements = cashStatus?.movements || [];

  // Paginación y Filtrado de Movimientos del Turno Activo
  const filteredMovements = useMemo(() => {
    if (!movementSearch.trim()) return activeMovements;
    const term = movementSearch.toLowerCase();
    return activeMovements.filter((m) => {
      const matchConcept = (m.concept || '').toLowerCase().includes(term);
      const matchMethod = (m.paymentMethod || '').toLowerCase().includes(term);
      return matchConcept || matchMethod;
    });
  }, [activeMovements, movementSearch]);

  const paginatedMovements = useMemo(() => {
    const start = (movementPage - 1) * ITEMS_PER_PAGE;
    return filteredMovements.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredMovements, movementPage]);

  const totalMovementPages = Math.ceil(filteredMovements.length / ITEMS_PER_PAGE) || 1;

  // Comprobantes de Caja Activa
  const activeClosureReceipts = useMemo(() => {
    if (!activeClosureId) return [];
    return receipts.filter((r) => r.cashMovements && r.cashMovements.some((cm) => cm.cashClosureId === activeClosureId));
  }, [receipts, activeClosureId]);

  const filteredReceipts = useMemo(() => {
    return activeClosureReceipts.filter((r) => !receiptSearch || r.receiptNumber.toLowerCase().includes(receiptSearch.toLowerCase()) || `${r.user?.lastName || ''} ${r.user?.firstName || ''}`.toLowerCase().includes(receiptSearch.toLowerCase()));
  }, [activeClosureReceipts, receiptSearch]);

  const paginatedReceipts = useMemo(() => {
    const start = (receiptPage - 1) * ITEMS_PER_PAGE;
    return filteredReceipts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredReceipts, receiptPage]);

  const totalReceiptPages = Math.ceil(filteredReceipts.length / ITEMS_PER_PAGE) || 1;

  // Historial de Cierres
  const filteredClosures = useMemo(() => {
    return closureHistory.filter((c) => {
      const matchSearch = !closureSearch || (c.notes || '').toLowerCase().includes(closureSearch.toLowerCase());
      const matchDate = !closureDateFilter || new Date(c.openedAt).toISOString().split('T')[0] === closureDateFilter;
      return matchSearch && matchDate;
    });
  }, [closureHistory, closureSearch, closureDateFilter]);

  const paginatedClosures = useMemo(() => {
    const start = (closurePage - 1) * ITEMS_PER_PAGE;
    return filteredClosures.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredClosures, closurePage]);

  const totalClosurePages = Math.ceil(filteredClosures.length / ITEMS_PER_PAGE) || 1;

  // Definición de Columnas para Tablas
  const movementColumns = [
    { key: 'createdAt', label: 'Hora', render: (m) => <span style={{ fontFamily: 'monospace', color: '#64748b' }}>{formatDate(m.createdAt)}</span> },
    { key: 'concept', label: 'Concepto', render: (m) => <strong style={{ fontWeight: 600, color: '#0f172a' }}>{m.concept}</strong> },
    { key: 'paymentMethod', label: 'Medio', render: (m) => <Badge variant="info" showDot>{m.paymentMethod}</Badge> },
    {
      key: 'amount',
      label: 'Monto',
      align: 'right',
      render: (m) => (
        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: m.type === 'EXPENSE' ? '#e11d48' : '#059669' }}>
          {m.type === 'EXPENSE' ? '-' : '+'}{formatCurrency(m.amount)}
        </span>
      ),
    },
  ];

  const closureColumns = [
    { key: 'openedAt', label: 'Apertura', render: (r) => formatDate(r.openedAt) },
    { key: 'closedAt', label: 'Cierre', render: (r) => (r.closedAt ? formatDate(r.closedAt) : 'En curso') },
    { key: 'expectedCash', label: 'Esperado', align: 'right', render: (r) => formatCurrency(r.expectedCash) },
    { key: 'actualCash', label: 'Real', align: 'right', render: (r) => formatCurrency(r.actualCash || 0) },
    {
      key: 'cashDifference',
      label: 'Diferencia',
      align: 'right',
      render: (r) => (
        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: Number(r.cashDifference) < 0 ? '#e11d48' : '#059669' }}>
          {formatCurrency(r.cashDifference || 0)}
        </span>
      ),
    },
    { key: 'status', label: 'Estado', render: (r) => <Badge variant={r.status === 'CLOSED' ? 'neutral' : 'success'} showDot>{r.status === 'CLOSED' ? 'CERRADA' : 'ABIERTA'}</Badge> },
    { key: 'actions', label: 'Acción', align: 'right', render: (r) => <Button size="sm" variant="outline" onClick={() => setSelectedClosure(r)}>👁 Detalle</Button> },
  ];

  const pendingReceiptColumns = [
    { key: 'receiptNumber', label: 'Nº Recibo', render: (r) => <strong style={{ fontFamily: 'monospace', color: '#0284c7' }}>{r.receiptNumber}</strong> },
    { key: 'issueDate', label: 'Fecha', render: (r) => formatDate(r.issueDate) },
    { key: 'user', label: 'Cliente', render: (r) => (r.user ? `${r.user.lastName}, ${r.user.firstName}` : '-') },
    { key: 'totalAmount', label: 'Monto', align: 'right', render: (r) => <strong style={{ fontFamily: 'monospace', color: '#059669' }}>{formatCurrency(r.totalAmount)}</strong> },
    { key: 'paymentMethod', label: 'Pago', render: (r) => <Badge variant="info" showDot>{r.paymentMethod}</Badge> },
    { key: 'actions', label: 'Acción', align: 'right', render: (r) => <Button size="sm" variant="outline" onClick={() => setReceiptEditModal({ isOpen: true, receipt: r, newMethod: r.paymentMethod })}>✏ Cambiar Pago</Button> },
  ];

  const handleCloseCashSubmit = async () => {
    if (closeCashInput === '' || isNaN(closeCashInput)) return alert('Ingresá monto contado');
    if (window.confirm(`¿Confirmás cierre con $${closeCashInput}?`)) {
      setIsClosingCash(true);
      try {
        await onCloseCash(closeCashInput);
        setCloseCashInput('');
        alert('🔒 Caja cerrada exitosamente');
      } catch {
        alert('Error al cerrar caja');
      } finally {
        setIsClosingCash(false);
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <ThreeCol gap={12}>
        <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', background: '#fff' }}>
          <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>💵 Efectivo Esperado</span>
          <div style={{ fontSize: '18px', fontWeight: 900, fontFamily: 'monospace', color: '#059669' }}>{formatCurrency(breakdown.CASH || 0)}</div>
        </div>
        <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', background: '#fff' }}>
          <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>🏦 Transferencias</span>
          <div style={{ fontSize: '18px', fontWeight: 900, fontFamily: 'monospace' }}>{formatCurrency(breakdown.TRANSFER || 0)}</div>
        </div>
        <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', background: '#fff' }}>
          <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>🔴 Egresos</span>
          <div style={{ fontSize: '18px', fontWeight: 900, fontFamily: 'monospace', color: '#e11d48' }}>{formatCurrency(breakdown.EXPENSES || 0)}</div>
        </div>
      </ThreeCol>

      <OneLine gap={8}>
        {[
          { k: 'current', l: 'Caja Activa' },
          { k: 'pendingReceipts', l: `Comprobantes (${activeClosureReceipts.length})` },
          { k: 'closures', l: 'Historial' },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setSubTab(t.k)}
            style={{
              flex: '0 0 auto',
              padding: '8px 14px',
              borderRadius: '999px',
              border: '1px solid #cbd5e1',
              background: subTab === t.k ? '#0f172a' : '#fff',
              color: subTab === t.k ? '#38bdf8' : '#334155',
              fontWeight: 700,
              fontSize: '12px',
            }}
          >
            {t.l}
          </button>
        ))}
      </OneLine>

      {subTab === 'current' && (
        <FormSection title="Operaciones y Arqueo Diario" icon="📊">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '11px', color: '#64748b' }}>Sesión iniciada {formatDate(cashStatus?.openedAt)}</span>
            <Button variant="outline" size="sm" onClick={() => setIsMovementModalOpen(true)}>➕ Ingreso / Egreso</Button>
          </div>
          <TwoCol>
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#0ea5e9' }}>Monto contado real en efectivo ($)</label>
              <input
                type="number"
                placeholder="0.00"
                value={closeCashInput}
                onChange={(e) => setCloseCashInput(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'monospace', fontWeight: 700, fontSize: '14px' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <Button variant="primary" onClick={handleCloseCashSubmit} isLoading={isClosingCash} style={{ width: '100%' }}>🔒 Arquear y Cerrar Caja</Button>
            </div>
          </TwoCol>

          <div style={{ marginTop: '16px' }}>
            <h5 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', margin: '0 0 8px 0' }}>Movimientos del Turno</h5>
            <OneLine>
              <input
                type="text"
                placeholder="🔍 Buscar por concepto o medio de pago..."
                value={movementSearch}
                onChange={(e) => {
                  setMovementSearch(e.target.value);
                  setMovementPage(1);
                }}
                style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace', flex: '0 0 auto' }}>
                {filteredMovements.length} movimientos
              </span>
            </OneLine>

            <div style={{ marginTop: '12px' }}>
              <Table columns={movementColumns} data={paginatedMovements} emptyMessage="No hay movimientos registrados en este turno." />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px' }}>
              <span>Página {movementPage}/{totalMovementPages}</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <Button size="sm" variant="outline" disabled={movementPage === 1} onClick={() => setMovementPage((p) => p - 1)}>
                  Anterior
                </Button>
                <Button size="sm" variant="outline" disabled={movementPage === totalMovementPages} onClick={() => setMovementPage((p) => p + 1)}>
                  Siguiente
                </Button>
              </div>
            </div>
          </div>
        </FormSection>
      )}

      {subTab === 'pendingReceipts' && (
        <FormSection title={`Comprobantes Caja Activa (${activeClosureReceipts.length})`} icon="🧾">
          <OneLine>
            <input
              type="text"
              placeholder="🔍 Buscar recibo o cliente..."
              value={receiptSearch}
              onChange={(e) => {
                setReceiptSearch(e.target.value);
                setReceiptPage(1);
              }}
              style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
          </OneLine>
          <div style={{ marginTop: '12px' }}>
            <Table columns={pendingReceiptColumns} data={paginatedReceipts} emptyMessage="No hay comprobantes en esta caja." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px' }}>
            <span>Página {receiptPage}/{totalReceiptPages}</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <Button size="sm" variant="outline" disabled={receiptPage === 1} onClick={() => setReceiptPage((p) => p - 1)}>
                Anterior
              </Button>
              <Button size="sm" variant="outline" disabled={receiptPage === totalReceiptPages} onClick={() => setReceiptPage((p) => p + 1)}>
                Siguiente
              </Button>
            </div>
          </div>
        </FormSection>
      )}

      {subTab === 'closures' && (
        <FormSection title="Historial Cajas Cerradas" icon="📚">
          <OneLine>
            <input
              type="text"
              placeholder="🔍 Buscar notas o responsable..."
              value={closureSearch}
              onChange={(e) => {
                setClosureSearch(e.target.value);
                setClosurePage(1);
              }}
              style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            <input
              type="date"
              value={closureDateFilter}
              onChange={(e) => {
                setClosureDateFilter(e.target.value);
                setClosurePage(1);
              }}
              style={{ flex: '0 0 160px', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
          </OneLine>
          <div style={{ marginTop: '12px' }}>
            <Table columns={closureColumns} data={paginatedClosures} emptyMessage="Sin cierres." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px' }}>
            <span>Página {closurePage}/{totalClosurePages}</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <Button size="sm" variant="outline" disabled={closurePage === 1} onClick={() => setClosurePage((p) => p - 1)}>
                Anterior
              </Button>
              <Button size="sm" variant="outline" disabled={closurePage === totalClosurePages} onClick={() => setClosurePage((p) => p + 1)}>
                Siguiente
              </Button>
            </div>
          </div>
        </FormSection>
      )}

      <Modal isOpen={!!selectedClosure} onClose={() => setSelectedClosure(null)} title="Detalle Caja Cerrada">
        {selectedClosure && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px' }}>
            <TwoCol>
              <div>Esperado: {formatCurrency(selectedClosure.expectedCash)}</div>
              <div>Real: {formatCurrency(selectedClosure.actualCash)}</div>
            </TwoCol>
          </div>
        )}
      </Modal>

      <Modal isOpen={receiptEditModal.isOpen} onClose={() => setReceiptEditModal({ isOpen: false, receipt: null, newMethod: 'CASH' })} title="Modificar Forma Pago">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <select value={receiptEditModal.newMethod} onChange={(e) => setReceiptEditModal({ ...receiptEditModal, newMethod: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 700 }}>
            <option value="CASH">Efectivo</option>
            <option value="TRANSFER">Transferencia</option>
            <option value="DEBIT_CARD">Débito</option>
            <option value="CREDIT_CARD">Crédito</option>
          </select>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <Button variant="outline" onClick={() => setReceiptEditModal({ isOpen: false, receipt: null, newMethod: 'CASH' })}>Cancelar</Button>
            <Button
              variant="primary"
              onClick={async () => {
                await onUpdateReceiptPayment(receiptEditModal.receipt.id, receiptEditModal.newMethod);
                setReceiptEditModal({ isOpen: false, receipt: null, newMethod: 'CASH' });
              }}
            >
              💾 Guardar
            </Button>
          </div>
        </div>
      </Modal>

      <CashMovementModal isOpen={isMovementModalOpen} onClose={() => setIsMovementModalOpen(false)} onSubmit={onNewMovement} />
    </div>
  );
}