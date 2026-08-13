import React, { useState, useEffect, useMemo } from 'react';
import { getUsers } from '../api/userApi';
import {
  getPrices,
  getAccountStatement,
  issueReceipt,
} from '../api/financeApi';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function ReceiptFormBlock({ onSuccess }) {
  // Datos base
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [priceList, setPriceList] = useState([]);

  // Cta Cte y Deudas pendientes
  const [pendingDebits, setPendingDebits] = useState([]);
  const [userBalance, setUserBalance] = useState(0);
  const [loadingDebits, setLoadingDebits] = useState(false);

  // Modal de selección de deudas
  const [isDebitsModalOpen, setIsDebitsModalOpen] = useState(false);
  const [selectedModalDebitIds, setSelectedModalDebitIds] = useState([]);

  // Ítems del recibo en construcción
  const [receiptItems, setReceiptItems] = useState([]);

  // Formulario ítem manual o de catálogo
  const [selectedPriceId, setSelectedPriceId] = useState('');
  const [customConcept, setCustomConcept] = useState('');
  const [customAmount, setCustomAmount] = useState('');

  // Opciones de cobro
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [globalAdjustment, setGlobalAdjustment] = useState(0);
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedUserId) {
      loadUserPendingDebits(selectedUserId);
    } else {
      setPendingDebits([]);
      setUserBalance(0);
    }
  }, [selectedUserId]);

  const loadInitialData = async () => {
    try {
      const [uRes, pRes] = await Promise.all([
        getUsers({ limit: 200 }).catch(() => ({ data: [] })),
        getPrices().catch(() => []),
      ]);

      const userList = Array.isArray(uRes?.data) ? uRes.data : Array.isArray(uRes) ? uRes : [];
      setUsers(userList);
      if (userList.length > 0) setSelectedUserId(String(userList[0].id));

      const prices = Array.isArray(pRes?.data) ? pRes.data : Array.isArray(pRes) ? pRes : [];
      setPriceList(prices);
    } catch (err) {
      console.error('Error al cargar datos de ventanilla:', err);
    }
  };

  const loadUserPendingDebits = async (userId) => {
    setLoadingDebits(true);
    try {
      const res = await getAccountStatement(userId);
      const data = res?.data || res || { movements: [], balance: 0 };
      const movements = data.movements || [];

      // Filtrar cuotas impagas (status 'PENDING')
      const debits = movements.filter((m) => m.type === 'DEBIT' && m.status === 'PENDING');
      setPendingDebits(debits);
      setUserBalance(data.balance || 0);
      setSelectedModalDebitIds([]);
    } catch (err) {
      console.error('Error al consultar deudas:', err);
    } finally {
      setLoadingDebits(false);
    }
  };

  // Manejo de Modal
  const handleOpenModal = () => {
    // Pre-seleccionar en el modal las cuotas que no hayan sido agregadas aún
    const available = pendingDebits
      .filter((d) => !receiptItems.some((item) => item.accountMovementId === d.id))
      .map((d) => d.id);
    setSelectedModalDebitIds(available);
    setIsDebitsModalOpen(true);
  };

  const handleToggleModalDebit = (id) => {
    setSelectedModalDebitIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllModalDebits = () => {
    if (selectedModalDebitIds.length === pendingDebits.length) {
      setSelectedModalDebitIds([]);
    } else {
      setSelectedModalDebitIds(pendingDebits.map((d) => d.id));
    }
  };

  const handleConfirmModalSelection = () => {
    const selectedDebits = pendingDebits.filter((d) => selectedModalDebitIds.includes(d.id));

    // Filtrar los que no estén ya en el recibo
    const newItems = selectedDebits
      .filter((debit) => !receiptItems.some((item) => item.accountMovementId === debit.id))
      .map((debit) => ({
        id: `debit-${debit.id}`,
        accountMovementId: debit.id,
        concept: debit.concept,
        baseAmount: Number(debit.amount),
        finalAmount: Number(debit.amount),
        isFromAccount: true,
      }));

    setReceiptItems((prev) => [...prev, ...newItems]);
    setIsDebitsModalOpen(false);
  };

  // Agregar Ítem Catálogo / Libre
  const handleAddCatalogItem = () => {
    if (selectedPriceId) {
      const priceObj = priceList.find((p) => String(p.id) === String(selectedPriceId));
      if (!priceObj) return;

      const courseName = priceObj.course ? ` - ${priceObj.course.name}` : '';
      const conceptStr = `${priceObj.itemType}${courseName}`;

      setReceiptItems((prev) => [
        ...prev,
        {
          id: `cat-${Date.now()}`,
          concept: conceptStr,
          baseAmount: Number(priceObj.amount),
          finalAmount: Number(priceObj.amount),
          isFromAccount: false,
        },
      ]);
      setSelectedPriceId('');
    } else if (customConcept && customAmount) {
      setReceiptItems((prev) => [
        ...prev,
        {
          id: `custom-${Date.now()}`,
          concept: customConcept,
          baseAmount: Number(customAmount),
          finalAmount: Number(customAmount),
          isFromAccount: false,
        },
      ]);
      setCustomConcept('');
      setCustomAmount('');
    } else {
      alert('Seleccioná un arancel o completá concepto y monto.');
    }
  };

  const handleRemoveItem = (id) => {
    setReceiptItems((prev) => prev.filter((item) => item.id !== id));
  };

  const subtotal = useMemo(() => {
    return receiptItems.reduce((acc, item) => acc + Number(item.finalAmount || 0), 0);
  }, [receiptItems]);

  const totalToPay = subtotal + Number(globalAdjustment || 0);

  const handleSubmitReceipt = async (e) => {
    e.preventDefault();
    if (receiptItems.length === 0) {
      return alert('Agregá al menos un ítem o cuota al recibo.');
    }
    if (totalToPay <= 0) {
      return alert('El monto total debe ser mayor a cero.');
    }
    if (Number(globalAdjustment) !== 0 && !adjustmentReason.trim()) {
      return alert('Ingresá el motivo del ajuste aplicado para auditoría.');
    }

    setSubmitting(true);
    try {
      const itemsPayload = receiptItems.map((item) => ({
        accountMovementId: item.accountMovementId || null,
        concept: item.concept,
        baseAmount: item.baseAmount,
        finalAmount: item.finalAmount,
        isFromAccount: item.isFromAccount || false,
      }));

      await issueReceipt({
        userId: Number(selectedUserId),
        paymentMethod,
        items: itemsPayload,
        globalAdjustment: Number(globalAdjustment),
        adjustmentReason: Number(globalAdjustment) !== 0 ? adjustmentReason : null,
        remarks,
      });

      alert('🧾 ¡Recibo emitido e impactado en Cta Cte y Caja!');
      setReceiptItems([]);
      setRemarks('');
      setGlobalAdjustment(0);
      setAdjustmentReason('');

      loadUserPendingDebits(selectedUserId);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
      alert('Error al emitir el recibo.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedUserObj = users.find((u) => String(u.id) === String(selectedUserId));

  return (
    <div className="finance-card space-y-5 max-w-5xl mx-auto">
      {/* 1. SELECCIÓN DE CLIENTE Y BOTÓN A MODAL DE CUOTAS */}
      <div className="form-section-card">
        <h4 className="form-section-header">👤 Cliente / Alumno</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Buscar Alumno por Nombre o DNI</label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="filter-select w-full font-bold text-sm"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.lastName}, {u.firstName} (DNI: {u.dni || 'S/D'})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded border">
            <div>
              <span className="text-[11px] text-slate-500 block">Saldo Deudor Cta Cte:</span>
              <span className={`font-mono font-bold text-sm ${userBalance > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                {formatCurrency(userBalance)}
              </span>
            </div>

            <Button
              type="button"
              variant={pendingDebits.length > 0 ? 'primary' : 'secondary'}
              onClick={handleOpenModal}
              disabled={pendingDebits.length === 0}
              className="text-xs"
            >
              📋 Cuotas Impagas ({pendingDebits.length})
            </Button>
          </div>
        </div>
      </div>

      {/* 2. TABLA DE ÍTEMS DEL BORRADOR DE RECIBO */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-slate-800 text-xs">Ítems Incluidos en este Recibo</h4>
          <span className="text-xs text-slate-500 font-bold">{receiptItems.length} concepto(s)</span>
        </div>

        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-900 text-sky-400 font-semibold">
            <tr>
              <th className="p-2.5">Origen</th>
              <th className="p-2.5">Concepto</th>
              <th className="p-2.5 text-right">Monto ($)</th>
              <th className="p-2.5 text-center">Acción</th>
            </tr>
          </thead>
          <tbody>
            {receiptItems.length > 0 ? (
              receiptItems.map((item) => (
                <tr key={item.id} className="border-b hover:bg-slate-50">
                  <td className="p-2.5">
                    {item.isFromAccount ? (
                      <Badge variant="warning">🔗 Cuota Cta Cte</Badge>
                    ) : (
                      <Badge variant="info">Ventanilla Directa</Badge>
                    )}
                  </td>
                  <td className="p-2.5 font-bold text-slate-800">{item.concept}</td>
                  <td className="p-2.5 text-right font-mono font-bold text-emerald-700 text-sm">
                    {formatCurrency(item.finalAmount)}
                  </td>
                  <td className="p-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-rose-600 hover:text-rose-800 font-bold px-2 py-1 rounded border border-rose-200 bg-rose-50"
                    >
                      🗑️ Quitar
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-4 text-center text-slate-400 italic">
                  No hay ítems cargados. Hacé clic en "📋 Cuotas Impagas" o agregá un arancel libre abajo.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 3. AGREGAR OTROS ARANCELES DE LISTA O LIBRES */}
      <div className="form-section-card space-y-3">
        <h4 className="form-section-header">🏷️ Agregar Arancel Extra o Concepto Varios</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Lista de Precios</label>
            <select
              value={selectedPriceId}
              onChange={(e) => {
                setSelectedPriceId(e.target.value);
                setCustomConcept('');
                setCustomAmount('');
              }}
              className="filter-select w-full text-xs"
            >
              <option value="">-- Seleccionar Arancel --</option>
              {priceList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.itemType} {p.course ? `(${p.course.name})` : ''} - ${p.amount}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Concepto Personalizado</label>
            <input
              type="text"
              placeholder="Ej: Material impreso / Libro"
              value={customConcept}
              onChange={(e) => {
                setCustomConcept(e.target.value);
                setSelectedPriceId('');
              }}
              className="filter-input w-full text-xs"
            />
          </div>

          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Monto ($)</label>
              <input
                type="number"
                placeholder="0.00"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="filter-input w-full text-xs font-mono font-bold"
              />
            </div>
            <Button type="button" variant="secondary" onClick={handleAddCatalogItem}>
              + Agregar Ítem
            </Button>
          </div>
        </div>
      </div>

      {/* 4. RESUMEN DE COBRO Y EMISIÓN */}
      <form onSubmit={handleSubmitReceipt} className="bg-slate-50 p-4 rounded-lg border space-y-4 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Medio de Pago</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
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
            value={globalAdjustment}
            onChange={(e) => setGlobalAdjustment(e.target.value)}
          />

          {Number(globalAdjustment) !== 0 && (
            <div>
              <label className="block font-bold text-amber-900 mb-1">Motivo del Ajuste (Auditoría)</label>
              <input
                type="text"
                placeholder="Ej: Beca o bonificación"
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
                className="filter-input w-full"
                required
              />
            </div>
          )}
        </div>

        <Input
          label="Observaciones (Figuran en el comprobante emitido)"
          placeholder="Ej: Comprobante de transferencia N° 48392"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
        />

        <div className="p-3 bg-slate-900 text-white rounded-lg flex justify-between items-center">
          <div>
            <span className="text-xs text-slate-300 block">Subtotal Ítems: {formatCurrency(subtotal)}</span>
            <span className="text-sm font-bold text-sky-400">TOTAL A COBRAR EN CAJA:</span>
          </div>
          <span className="text-2xl font-mono font-bold text-emerald-400">
            {formatCurrency(totalToPay)}
          </span>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            variant="primary"
            disabled={submitting || receiptItems.length === 0}
            className="text-sm py-2.5 px-6 font-bold"
          >
            {submitting ? 'Procesando...' : '🧾 Confirmar y Emitir Recibo'}
          </Button>
        </div>
      </form>

      {/* MODAL: SELECCIÓN DE CUOTAS IMPAGAS */}
      <Modal
        isOpen={isDebitsModalOpen}
        onClose={() => setIsDebitsModalOpen(false)}
        title={`Cuotas y Cargos Pendientes — ${selectedUserObj ? `${selectedUserObj.lastName}, ${selectedUserObj.firstName}` : 'Alumno'}`}
      >
        <div className="space-y-4 text-xs">
          <div className="flex justify-between items-center bg-amber-50 p-2.5 rounded border border-amber-200">
            <span className="font-bold text-amber-900">
              {pendingDebits.length} cuota(s) pendiente(s) registradas
            </span>
            <button
              type="button"
              onClick={handleSelectAllModalDebits}
              className="text-sky-700 underline font-bold"
            >
              {selectedModalDebitIds.length === pendingDebits.length ? 'Desmarcar Todas' : 'Seleccionar Todas'}
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
            {pendingDebits.map((d) => {
              const isChecked = selectedModalDebitIds.includes(d.id);
              return (
                <label
                  key={d.id}
                  className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                    isChecked ? 'bg-sky-50 border-sky-400' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleModalDebit(d.id)}
                      className="w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <strong className="block text-slate-900">{d.concept}</strong>
                      <span className="text-[11px] text-slate-500">Fecha: {formatDate(d.createdAt)}</span>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-700 text-sm">
                    {formatCurrency(d.amount)}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="flex justify-between items-center pt-3 border-t">
            <span className="font-bold text-slate-700">
              Seleccionadas: {selectedModalDebitIds.length} cuota(s)
            </span>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setIsDebitsModalOpen(false)}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirmModalSelection}
                disabled={selectedModalDebitIds.length === 0}
              >
                ➕ Agregar Seleccionadas al Recibo
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}