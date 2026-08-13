import React, { useState, useEffect, useMemo } from 'react';
import { getUsers } from '../api/userApi';
import {
  getAccountStatement,
  createDebit,
  issueReceipt,
  cancelAccountMovement,
} from '../api/financeApi';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { formatCurrency, formatDate } from '../utils/formatters';

const ITEMS_PER_PAGE = 10;

export default function AccountStatementBlock({ onReceiptIssued }) {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');

  const [statementData, setStatementData] = useState({ user: null, movements: [], balance: 0 });
  const [loading, setLoading] = useState(false);

  const [selectedDebitIds, setSelectedDebitIds] = useState([]);

  const [filterStatus, setFilterStatus] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const [isNewDebitModalOpen, setIsNewDebitModalOpen] = useState(false);
  const [newDebitForm, setNewDebitForm] = useState({
    conceptCategory: 'EXAM_DELF',
    customConcept: '',
    amount: '',
    dueDate: '',
  });

  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payForm, setPayForm] = useState({
    paymentMethod: 'CASH',
    globalAdjustment: 0,
    adjustmentReason: '',
    remarks: '',
  });

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (selectedUserId) {
      loadStatement(selectedUserId);
    }
  }, [selectedUserId]);

  const loadUsers = async () => {
    try {
      const res = await getUsers({ limit: 200 });
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setUsers(list);
      if (list.length > 0) setSelectedUserId(String(list[0].id));
    } catch (err) {
      console.error('Error al cargar alumnos para Cta Cte:', err);
    }
  };

  const loadStatement = async (userId) => {
    setLoading(true);
    try {
      const res = await getAccountStatement(userId);
      const data = res?.data || res || { user: null, movements: [], balance: 0 };
      setStatementData(data);
      setSelectedDebitIds([]);
    } catch (err) {
      console.error('Error al cargar estado de cuenta:', err);
    } finally {
      setLoading(false);
    }
  };

  const movements = statementData.movements || [];

  // CORRECCIÓN: Filtra correctamente los cargos pendientes (DEBIT que no han sido pagados ni anulados)
  const pendingDebits = useMemo(() => {
    return movements.filter(
      (m) =>
        m.type === 'DEBIT' &&
        (m.status === 'PENDING' || !m.status || m.status === null) &&
        m.status !== 'PAID' &&
        m.status !== 'CANCELLED'
    );
  }, [movements]);

  const totalPendingBalance = useMemo(() => {
    return pendingDebits.reduce((acc, m) => acc + Number(m.amount || 0), 0);
  }, [pendingDebits]);

  const totalPaid = useMemo(() => {
    return movements
      .filter((m) => m.status === 'PAID' || m.type === 'CREDIT')
      .reduce((acc, m) => acc + Number(m.amount || 0), 0);
  }, [movements]);

  const handleToggleSelectDebit = (id) => {
    setSelectedDebitIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllPending = () => {
    if (selectedDebitIds.length === pendingDebits.length) {
      setSelectedDebitIds([]);
    } else {
      setSelectedDebitIds(pendingDebits.map((m) => m.id));
    }
  };

  const selectedItemsToPay = useMemo(() => {
    return movements.filter((m) => selectedDebitIds.includes(m.id));
  }, [movements, selectedDebitIds]);

  const selectedSubtotal = useMemo(() => {
    return selectedItemsToPay.reduce((acc, m) => acc + Number(m.amount || 0), 0);
  }, [selectedItemsToPay]);

  const grandTotalToPay = selectedSubtotal + Number(payForm.globalAdjustment || 0);

  const handleCreateDebitSubmit = async (e) => {
    e.preventDefault();
    if (!newDebitForm.amount || Number(newDebitForm.amount) <= 0) {
      return alert('El monto del cargo debe ser mayor a 0');
    }

    const finalConcept =
      newDebitForm.conceptCategory === 'CUSTOM'
        ? newDebitForm.customConcept
        : `${getCategoryLabel(newDebitForm.conceptCategory)}${newDebitForm.customConcept ? ` - ${newDebitForm.customConcept}` : ''}`;

    try {
      await createDebit({
        userId: Number(selectedUserId),
        concept: finalConcept,
        amount: Number(newDebitForm.amount),
        dueDate: newDebitForm.dueDate || null,
      });

      alert('¡Cargo agregado correctamente a la Cuenta Corriente!');
      setIsNewDebitModalOpen(false);
      setNewDebitForm({ conceptCategory: 'EXAM_DELF', customConcept: '', amount: '', dueDate: '' });
      loadStatement(selectedUserId);
    } catch (err) {
      alert('Error al generar el cargo.');
    }
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (selectedDebitIds.length === 0) return alert('No hay cargos seleccionados.');
    if (grandTotalToPay <= 0) return alert('El monto total a cobrar debe ser mayor a cero.');
    if (Number(payForm.globalAdjustment) !== 0 && !payForm.adjustmentReason.trim()) {
      return alert('Ingresá el motivo de auditoría para el ajuste aplicado.');
    }

    try {
      const receiptItems = selectedItemsToPay.map((m) => ({
        accountMovementId: m.id,
        concept: m.concept,
        baseAmount: Number(m.amount),
        finalAmount: Number(m.amount),
      }));

      await issueReceipt({
        userId: Number(selectedUserId),
        paymentMethod: payForm.paymentMethod,
        items: receiptItems,
        globalAdjustment: Number(payForm.globalAdjustment),
        adjustmentReason: Number(payForm.globalAdjustment) !== 0 ? payForm.adjustmentReason : null,
        remarks: payForm.remarks,
      });

      alert('🧾 ¡Cobro procesado correctamente y Recibo emitido!');
      setIsPayModalOpen(false);
      setSelectedDebitIds([]);
      loadStatement(selectedUserId);
      if (onReceiptIssued) onReceiptIssued();
    } catch (err) {
      alert('Error al procesar el cobro en ventanilla.');
    }
  };

  const handleCancelDebit = async (movement) => {
    if (
      window.confirm(
        `¿Estás seguro de anular el cargo "${movement.concept}" por ${formatCurrency(movement.amount)}?`
      )
    ) {
      try {
        await cancelAccountMovement(movement.id);
        alert('Cargo anulado correctamente.');
        loadStatement(selectedUserId);
      } catch (err) {
        alert('Error al anular el cargo.');
      }
    }
  };

  const getCategoryLabel = (cat) => {
    switch (cat) {
      case 'EXAM_DELF': return 'Derecho a Examen DELF/DALF';
      case 'WORKSHOP': return 'Taller Especial / Seminario';
      case 'MATERIALS': return 'Material Didáctico / Libros';
      case 'ENROLLMENT': return 'Matrícula Anual';
      case 'MONTHLY_FEE': return 'Cuota Mensual';
      default: return 'Cargo Varios';
    }
  };

  const filteredMovements = useMemo(() => {
    return movements.filter((m) => {
      if (filterStatus === 'ALL') return true;
      const currentStatus = m.status || (m.type === 'DEBIT' ? 'PENDING' : 'PAID');
      return currentStatus === filterStatus;
    });
  }, [movements, filterStatus]);

  const paginatedMovements = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredMovements.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredMovements, currentPage]);

  const totalPages = Math.ceil(filteredMovements.length / ITEMS_PER_PAGE) || 1;

  const renderStatusBadge = (status, type) => {
    const actualStatus = status || (type === 'DEBIT' ? 'PENDING' : 'PAID');
    switch (actualStatus) {
      case 'PAID':
        return <Badge variant="success">PAID - SALDADO</Badge>;
      case 'PENDING':
        return <Badge variant="danger">PENDING - DEUDA</Badge>;
      case 'CANCELLED':
        return <Badge variant="gray">CANCELLED - ANULADO</Badge>;
      default:
        return <Badge variant="info">{actualStatus}</Badge>;
    }
  };

  const columns = [
    {
      key: 'select',
      label: (
        <input
          type="checkbox"
          checked={pendingDebits.length > 0 && selectedDebitIds.length === pendingDebits.length}
          onChange={handleSelectAllPending}
          disabled={pendingDebits.length === 0}
          className="w-4 h-4 cursor-pointer"
          title="Seleccionar todas las cuotas pendientes"
        />
      ),
      render: (row) =>
        row.type === 'DEBIT' && (row.status === 'PENDING' || !row.status) ? (
          <input
            type="checkbox"
            checked={selectedDebitIds.includes(row.id)}
            onChange={() => handleToggleSelectDebit(row.id)}
            className="w-4 h-4 cursor-pointer"
          />
        ) : null,
    },
    {
      key: 'createdAt',
      label: 'Fecha Emisión',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'concept',
      label: 'Concepto / Detalle',
      render: (row) => (
        <div>
          <strong className="text-slate-900 block">{row.concept}</strong>
          {row.dueDate && (
            <span className="text-[11px] text-slate-500">Vencimiento: {formatDate(row.dueDate)}</span>
          )}
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Monto ($)',
      render: (row) => (
        <span className={`font-mono font-bold ${row.type === 'DEBIT' ? 'text-slate-900' : 'text-emerald-700'}`}>
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Estado',
      render: (row) => renderStatusBadge(row.status, row.type),
    },
    {
      key: 'actions',
      label: 'Acción',
      render: (row) => (
        <div className="flex gap-1">
          {row.type === 'DEBIT' && (row.status === 'PENDING' || !row.status) && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => handleCancelDebit(row)}
              title="Anular cargo de la cuenta corriente"
            >
              🚫 Anular
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="finance-card space-y-4">
      <div className="form-section-card">
        <h4 className="form-section-header">👤 Selección de Alumno / Socio</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Buscar Alumno por Nombre o DNI</label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="filter-select w-full font-bold"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.lastName}, {u.firstName} (DNI: {u.dni || 'S/D'})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsNewDebitModalOpen(true)}>
              + Asignar Cargo Extraordinario
            </Button>
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">🔴 Saldo Deudor Total</span>
          <div className={`kpi-value ${totalPendingBalance > 0 ? 'text-rose-600' : 'accent'}`}>
            {formatCurrency(totalPendingBalance)}
          </div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">📋 Cuotas / Cargos Pendientes</span>
          <div className="kpi-value">{pendingDebits.length}</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">🟢 Total Saldado / Pagado</span>
          <div className="kpi-value accent">{formatCurrency(totalPaid)}</div>
        </div>
      </div>

      {selectedDebitIds.length > 0 && (
        <div className="bg-sky-50 border-2 border-sky-300 p-3 rounded-lg flex flex-wrap justify-between items-center gap-2">
          <div>
            <span className="text-xs font-bold text-sky-900 block">
              {selectedDebitIds.length} cargo(s) seleccionado(s) para cobro
            </span>
            <span className="text-sm font-mono font-black text-sky-950">
              Subtotal: {formatCurrency(selectedSubtotal)}
            </span>
          </div>
          <Button variant="primary" onClick={() => setIsPayModalOpen(true)}>
            💳 Cobrar Selección en Ventanilla
          </Button>
        </div>
      )}

      <div className="filter-bar">
        <div className="filter-group">
          <span>Filtrar por Estado:</span>
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="filter-select"
          >
            <option value="ALL">Todos los Movimientos</option>
            <option value="PENDING">Pendientes (Deuda)</option>
            <option value="PAID">Saldados (Pagados)</option>
            <option value="CANCELLED">Anulados</option>
          </select>
        </div>
      </div>

      <Table columns={columns} data={paginatedMovements} emptyMessage="No hay movimientos registrados para este usuario." />

      <div className="pagination-container">
        <span>
          Página {currentPage} de {totalPages} ({filteredMovements.length} movimientos)
        </span>
        <div className="pagination-controls">
          <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
            Anterior
          </button>
          <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
            Siguiente
          </button>
        </div>
      </div>

      <Modal
        isOpen={isNewDebitModalOpen}
        onClose={() => setIsNewDebitModalOpen(false)}
        title="Generar Cargo Extraordinario a Cta Cte"
      >
        <form onSubmit={handleCreateDebitSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Categoría del Cargo</label>
            <select
              value={newDebitForm.conceptCategory}
              onChange={(e) => setNewDebitForm({ ...newDebitForm, conceptCategory: e.target.value })}
              className="filter-select w-full"
            >
              <option value="EXAM_DELF">Derecho a Examen DELF/DALF</option>
              <option value="WORKSHOP">Taller Especial / Seminario</option>
              <option value="MATERIALS">Material Didáctico / Libros</option>
              <option value="ENROLLMENT">Matrícula Anual</option>
              <option value="MONTHLY_FEE">Cuota Mensual</option>
              <option value="CUSTOM">Otro / Personalizado</option>
            </select>
          </div>

          <Input
            label="Detalle / Observación adicional"
            placeholder="Ej: Examen B2 Sesión Noviembre"
            value={newDebitForm.customConcept}
            onChange={(e) => setNewDebitForm({ ...newDebitForm, customConcept: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Monto Aritmético ($)"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={newDebitForm.amount}
              onChange={(e) => setNewDebitForm({ ...newDebitForm, amount: e.target.value })}
              required
            />

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Fecha de Vencimiento</label>
              <input
                type="date"
                value={newDebitForm.dueDate}
                onChange={(e) => setNewDebitForm({ ...newDebitForm, dueDate: e.target.value })}
                className="filter-input w-full"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t">
            <Button type="button" variant="secondary" onClick={() => setIsNewDebitModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              💾 Guardar y Asignar Deuda
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="Cobro de Cuotas Seleccionadas en Ventanilla"
      >
        <form onSubmit={handlePaySubmit} className="space-y-4 text-xs">
          <div className="bg-slate-900 text-white p-3 rounded-lg space-y-1">
            <span className="text-sky-400 font-bold block">Resumen de Ítems a Cobrar ({selectedDebitIds.length})</span>
            <div className="max-h-28 overflow-y-auto divide-y divide-slate-800 text-[11px]">
              {selectedItemsToPay.map((item) => (
                <div key={item.id} className="flex justify-between py-1">
                  <span>{item.concept}</span>
                  <span className="font-mono font-bold">${item.amount}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Medio de Pago</label>
            <select
              value={payForm.paymentMethod}
              onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
              className="filter-select w-full font-bold"
            >
              <option value="CASH">💵 Efectivo</option>
              <option value="TRANSFER">🏦 Transferencia Bancaria</option>
              <option value="DEBIT_CARD">💳 Tarjeta de Débito</option>
              <option value="CREDIT_CARD">💳 Tarjeta de Crédito</option>
            </select>
          </div>

          <Input
            label="Ajuste / Bonificación Global ($)"
            type="number"
            step="0.01"
            placeholder="Ej: -200.00"
            value={payForm.globalAdjustment}
            onChange={(e) => setPayForm({ ...payForm, globalAdjustment: e.target.value })}
          />

          {Number(payForm.globalAdjustment) !== 0 && (
            <div>
              <label className="block font-bold text-amber-900 mb-1">Motivo del Ajuste (Auditoría)</label>
              <input
                type="text"
                placeholder="Ej: Beca del 10%"
                value={payForm.adjustmentReason}
                onChange={(e) => setPayForm({ ...payForm, adjustmentReason: e.target.value })}
                className="filter-input w-full"
                required
              />
            </div>
          )}

          <Input
            label="Observaciones (Comprobante)"
            placeholder="Ej: Pago en 2 cuotas"
            value={payForm.remarks}
            onChange={(e) => setPayForm({ ...payForm, remarks: e.target.value })}
          />

          <div className="bg-slate-100 p-3 rounded-lg border flex justify-between items-center font-bold text-sm">
            <span>TOTAL A COBRAR:</span>
            <span className="font-mono text-emerald-700 text-base">{formatCurrency(grandTotalToPay)}</span>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t">
            <Button type="button" variant="secondary" onClick={() => setIsPayModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              🧾 Confirmar Cobro y Emitir Recibo
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}