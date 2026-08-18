/**
 * Nombre: ReceiptFormBlock.jsx
 * Ruta relativa: frontend/src/blocks/ReceiptFormBlock.jsx
 * Descripción: Ventanilla de cobranza con imputación explícita de ítems a comisiones y períodos.
 *              Corrección en la carga y apertura del modal de cuotas adeudadas.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { getUsers } from '../api/userApi';
import { getPrices, getAccountStatement, issueReceipt, getSystemParameters } from '../api/financeApi';
import { getCommissions } from '../api/academicApi';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { TwoCol, OneLine, FormSection } from '../ui/FormLayout';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function ReceiptFormBlock({ onSuccess }) {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [priceList, setPriceList] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [pendingDebits, setPendingDebits] = useState([]);
  const [userBalance, setUserBalance] = useState(0);
  const [systemParams, setSystemParams] = useState({ LATE_PAYMENT_CUTOFF_DAY: '10', LATE_PAYMENT_SURCHARGE_PERCENTAGE: '10' });

  const [isDebitsModalOpen, setIsDebitsModalOpen] = useState(false);
  const [selectedModalDebitIds, setSelectedModalDebitIds] = useState([]);

  const [isMoraModalOpen, setIsMoraModalOpen] = useState(false);
  const [moraEvaluationData, setMoraEvaluationData] = useState(null);

  const [isExtraConceptModalOpen, setIsExtraConceptModalOpen] = useState(false);
  const [receiptItems, setReceiptItems] = useState([]);
  const [selectedPriceId, setSelectedPriceId] = useState('');
  const [selectedCommissionId, setSelectedCommissionId] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [customConcept, setCustomConcept] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [globalAdjustment, setGlobalAdjustment] = useState(0);
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadInitialData(); }, []);
  useEffect(() => {
    if (selectedUserId) loadUserPendingDebits(selectedUserId);
    else { setPendingDebits([]); setUserBalance(0); }
  }, [selectedUserId]);

  const loadInitialData = async () => {
    try {
      const [uRes, pRes, cRes, paramsRes] = await Promise.all([
        getUsers({ limit: 200 }).catch(() => ({ data: [] })),
        getPrices().catch(() => []),
        getCommissions().catch(() => []),
        getSystemParameters().catch(() => null),
      ]);
      const userList = Array.isArray(uRes?.data) ? uRes.data : Array.isArray(uRes) ? uRes : [];
      setUsers(userList);
      if (userList.length > 0) setSelectedUserId(String(userList[0].id));
      setPriceList(Array.isArray(pRes?.data) ? pRes.data : Array.isArray(pRes) ? pRes : []);
      setCommissions(Array.isArray(cRes?.data) ? cRes.data : Array.isArray(cRes) ? cRes : []);
      if (paramsRes) {
        setSystemParams(paramsRes.data || paramsRes);
      }
    } catch {}
  };

  const loadUserPendingDebits = async (userId) => {
    try {
      const res = await getAccountStatement(userId);
      const data = res?.data || res || { movements: [], balance: 0 };
      // Consideramos débitos pendientes aquellos con type === 'DEBIT' (y status PENDING si existe, o sin filtro estricto de status cerrado)
      const movements = data.movements || [];
      const debits = movements.filter((m) => m.type === 'DEBIT' && (!m.status || m.status === 'PENDING'));
      setPendingDebits(debits);
      setUserBalance(data.balance || data.summary?.currentBalance || 0);
      setSelectedModalDebitIds([]);
    } catch {
      setPendingDebits([]);
      setUserBalance(0);
    }
  };

  const handleOpenDebitsModal = () => {
    const available = pendingDebits.filter((d) => !receiptItems.some((item) => item.accountMovementId === d.id)).map((d) => d.id);
    setSelectedModalDebitIds(available);
    setIsDebitsModalOpen(true);
  };

  const handleToggleModalDebit = (id) => setSelectedModalDebitIds((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
  const handleSelectAllModalDebits = () => {
    if (selectedModalDebitIds.length === pendingDebits.length) setSelectedModalDebitIds([]);
    else setSelectedModalDebitIds(pendingDebits.map((d) => d.id));
  };

const handleConfirmModalSelection = () => {
    const selected = pendingDebits.filter((d) => selectedModalDebitIds.includes(d.id));
    const newItems = selected.filter((debit) => !receiptItems.some((item) => item.accountMovementId === debit.id)).map((debit) => ({
      id: `debit-${debit.id}`,
      accountMovementId: debit.id,
      concept: debit.concept,
      baseAmount: Number(debit.amount),
      finalAmount: Number(debit.amount),
      commissionId: debit.commissionId || null, // <--- Propaga la comisión del débito
      periodMonth: debit.periodMonth || Number(selectedMonth) || new Date().getMonth() + 1,
      periodYear: debit.periodYear || Number(selectedYear) || new Date().getFullYear(),
      isFromAccount: true,
    }));

    const cutoffDay = Number(systemParams.LATE_PAYMENT_CUTOFF_DAY || 10);
    const surchargePct = Number(systemParams.LATE_PAYMENT_SURCHARGE_PERCENTAGE || 10);
    const todayDay = new Date().getDate();

    if (todayDay > cutoffDay) {
      const totalDebitsAmount = newItems.reduce((acc, i) => acc + i.finalAmount, 0);
      const calculatedSurcharge = (totalDebitsAmount * surchargePct) / 100;

      if (calculatedSurcharge > 0) {
        setMoraEvaluationData({
          itemsToAdd: newItems,
          surchargeAmount: calculatedSurcharge,
          cutoffDay,
          surchargePct,
          totalDebitsAmount,
        });
        setIsDebitsModalOpen(false);
        setIsMoraModalOpen(true);
        return;
      }
    }

    setReceiptItems((prev) => [...prev, ...newItems]);
    setIsDebitsModalOpen(false);
  };

  const handleApplyMora = () => {
    if (!moraEvaluationData) return;
    setReceiptItems((prev) => [...prev, ...moraEvaluationData.itemsToAdd]);
    setGlobalAdjustment(moraEvaluationData.surchargeAmount);
    setAdjustmentReason(`Recargo por pago fuera de término (${moraEvaluationData.surchargePct}%)`);
    setIsMoraModalOpen(false);
    setMoraEvaluationData(null);
  };

  const handleWaiveMora = () => {
    if (!moraEvaluationData) return;
    setReceiptItems((prev) => [...prev, ...moraEvaluationData.itemsToAdd]);
    setIsMoraModalOpen(false);
    setMoraEvaluationData(null);
  };

  const handleAddExtraItemSubmit = (e) => {
    e.preventDefault();
    const commId = selectedCommissionId ? Number(selectedCommissionId) : null;
    const m = Number(selectedMonth);
    const y = Number(selectedYear);

    if (selectedPriceId) {
      const priceObj = priceList.find((p) => String(p.id) === String(selectedPriceId));
      if (!priceObj) return;
      const conceptStr = `${priceObj.itemType}${priceObj.course ? ` - ${priceObj.course.name}` : ''}`;
      setReceiptItems((prev) => [...prev, {
        id: `cat-${Date.now()}`,
        concept: conceptStr,
        baseAmount: Number(priceObj.amount),
        finalAmount: Number(priceObj.amount),
        commissionId: commId,
        periodMonth: m,
        periodYear: y,
        isFromAccount: false
      }]);
      setSelectedPriceId('');
      setIsExtraConceptModalOpen(false);
    } else if (customConcept && customAmount && Number(customAmount) > 0) {
      setReceiptItems((prev) => [...prev, {
        id: `custom-${Date.now()}`,
        concept: customConcept,
        baseAmount: Number(customAmount),
        finalAmount: Number(customAmount),
        commissionId: commId,
        periodMonth: m,
        periodYear: y,
        isFromAccount: false
      }]);
      setCustomConcept('');
      setCustomAmount('');
      setIsExtraConceptModalOpen(false);
    } else alert('Seleccioná arancel o concepto y monto');
  };

  const handleRemoveItem = (id) => setReceiptItems((prev) => prev.filter((item) => item.id !== id));
  const subtotal = useMemo(() => receiptItems.reduce((acc, item) => acc + Number(item.finalAmount || 0), 0), [receiptItems]);
  const totalToPay = subtotal + Number(globalAdjustment || 0);

  const handleSubmitReceipt = async (e) => {
    e.preventDefault();
    if (receiptItems.length === 0) return alert('Agregá al menos un ítem');
    if (totalToPay <= 0) return alert('Total debe ser > 0');
    if (Number(globalAdjustment) !== 0 && !adjustmentReason.trim()) return alert('Motivo de ajuste requerido');

    setSubmitting(true);
    try {
      await issueReceipt({
        userId: Number(selectedUserId),
        paymentMethod,
        items: receiptItems.map((item) => ({
          accountMovementId: item.accountMovementId || null,
          concept: item.concept,
          baseAmount: item.baseAmount,
          finalAmount: item.finalAmount,
          commissionId: item.commissionId ? Number(item.commissionId) : null,
          periodMonth: item.periodMonth ? Number(item.periodMonth) : null,
          periodYear: item.periodYear ? Number(item.periodYear) : null,
          isFromAccount: item.isFromAccount || false,
        })),
        globalAdjustment: Number(globalAdjustment),
        adjustmentReason: Number(globalAdjustment) !== 0 ? adjustmentReason : null,
        remarks,
      });
      alert('🧾 ¡Recibo emitido exitosamente!');
      setReceiptItems([]);
      setRemarks('');
      setGlobalAdjustment(0);
      setAdjustmentReason('');
      loadUserPendingDebits(selectedUserId);
      if (onSuccess) onSuccess();
    } catch {
      alert('Error al emitir el recibo');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '1100px' }}>
      <FormSection title="Cliente / Alumno" icon="👤">
        <TwoCol>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Buscar Alumno por Nombre o DNI</label>
            <select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 700 }}>
              <option value="">-- Seleccione --</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.lastName}, {u.firstName} (DNI: {u.dni || 'S/D'})</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 14px' }}>
            <div>
              <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Saldo Deudor Cta Cte</span>
              <div style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '16px', color: userBalance > 0 ? '#e11d48' : '#059669' }}>{formatCurrency(userBalance)}</div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button type="button" variant={pendingDebits.length > 0 ? 'primary' : 'outline'} onClick={handleOpenDebitsModal} disabled={pendingDebits.length === 0}>📋 Cuotas ({pendingDebits.length})</Button>
              <Button type="button" variant="outline" onClick={() => setIsExtraConceptModalOpen(true)}>🏷 Arancel Extra / Imputado</Button>
            </div>
          </div>
        </TwoCol>
      </FormSection>

      <FormSection title={`Ítems en Recibo (${receiptItems.length})`} icon="🧾">
        <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
          <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#0f172a', color: '#38bdf8', fontSize: '11px', textTransform: 'uppercase' }}>
              <tr>
                <th style={{ padding: '8px', textAlign: 'left' }}>Origen</th>
                <th style={{ padding: '8px', textAlign: 'left' }}>Concepto</th>
                <th style={{ padding: '8px', textAlign: 'center' }}>Comisión</th>
                <th style={{ padding: '8px', textAlign: 'center' }}>Período</th>
                <th style={{ padding: '8px', textAlign: 'right' }}>Monto</th>
                <th style={{ padding: '8px', textAlign: 'right' }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {receiptItems.length > 0 ? (
                receiptItems.map((item) => {
                  const commObj = commissions.find(c => c.id === item.commissionId);
                  return (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '8px' }}>{item.isFromAccount ? <Badge variant="warning" showDot>🔗 Cta Cte</Badge> : <Badge variant="info" showDot>Directa</Badge>}</td>
                      <td style={{ padding: '8px', fontWeight: 600 }}>{item.concept}</td>
                      <td style={{ padding: '8px', textAlign: 'center' }}>{commObj ? commObj.name : '-'}</td>
                      <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>{item.periodMonth ? `${String(item.periodMonth).padStart(2,'0')}/${item.periodYear}` : '-'}</td>
                      <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: '#059669' }}>{formatCurrency(item.finalAmount)}</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}><Button type="button" size="sm" variant="danger" onClick={() => handleRemoveItem(item.id)}>🗑 Quitar</Button></td>
                    </tr>
                  );
                })
              ) : (
                <tr><td colSpan={6} style={{ padding: '16px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic' }}>No hay ítems. Usá Cuotas Impagas o Arancel Extra.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </FormSection>

      <form onSubmit={handleSubmitReceipt} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <FormSection title="Medios de Pago y Emisión" icon="💳">
          <TwoCol>
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Medio de Pago</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 700 }}>
                <option value="CASH">💵 Efectivo</option>
                <option value="TRANSFER">🏦 Transferencia</option>
                <option value="DEBIT_CARD">💳 Débito</option>
                <option value="CREDIT_CARD">💳 Crédito</option>
              </select>
            </div>
            <Input label="Ajuste / Recargo / Bonificación ($)" type="number" step="0.01" placeholder="Ej: 200.00 o -200.00" value={globalAdjustment} onChange={(e) => setGlobalAdjustment(e.target.value)} />
          </TwoCol>
          <div style={{ height: '8px' }} />
          <TwoCol>
            {Number(globalAdjustment) !== 0 && <Input label="Motivo Ajuste (Auditoría)" placeholder="Ej: Recargo por mora / Beca" value={adjustmentReason} onChange={(e) => setAdjustmentReason(e.target.value)} required />}
            <Input label="Observaciones (en comprobante)" placeholder="Ej: Transferencia Nº 48392" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          </TwoCol>
          <div style={{ marginTop: '12px', background: '#0f172a', color: '#fff', padding: '14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }}>Subtotal Ítems: {formatCurrency(subtotal)}</span>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#38bdf8' }}>TOTAL A COBRAR EN CAJA:</div>
            </div>
            <span style={{ fontSize: '24px', fontFamily: 'monospace', fontWeight: 900, color: '#34d399' }}>{formatCurrency(totalToPay)}</span>
          </div>
        </FormSection>
        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
          <Button type="submit" variant="primary" isLoading={submitting} disabled={receiptItems.length === 0}>🧾 Confirmar y Emitir Recibo</Button>
        </div>
      </form>

      {/* Modal de Selección de Cuotas Adeudadas */}
      <Modal isOpen={isDebitsModalOpen} onClose={() => setIsDebitsModalOpen(false)} title="📋 Seleccionar Cuotas / Débitos Pendientes" size="lg">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#64748b' }}>Seleccioná las cuotas o cargos que querés incluir en este recibo:</span>
            <Button type="button" size="sm" variant="outline" onClick={handleSelectAllModalDebits}>
              {selectedModalDebitIds.length === pendingDebits.length ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
            </Button>
          </div>
          <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {pendingDebits.map((debit) => {
                  const isChecked = selectedModalDebitIds.includes(debit.id);
                  return (
                    <tr key={debit.id} onClick={() => handleToggleModalDebit(debit.id)} style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer', background: isChecked ? '#f0f9ff' : '#fff' }}>
                      <td style={{ padding: '8px', width: '30px', textAlign: 'center' }}>
                        <input type="checkbox" checked={isChecked} onChange={() => {}} />
                      </td>
                      <td style={{ padding: '8px', fontWeight: 600 }}>{debit.concept}</td>
                      <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>{debit.periodMonth ? `${String(debit.periodMonth).padStart(2,'0')}/${debit.periodYear}` : ''}</td>
                      <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: '#059669' }}>{formatCurrency(debit.amount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '10px' }}>
            <Button type="button" variant="outline" onClick={() => setIsDebitsModalOpen(false)}>Cancelar</Button>
            <Button type="button" variant="primary" onClick={handleConfirmModalSelection} disabled={selectedModalDebitIds.length === 0}>✔ Importar Seleccionadas</Button>
          </div>
        </div>
      </Modal>

      {/* Modal de Mora */}
      <Modal isOpen={isMoraModalOpen} onClose={() => setIsMoraModalOpen(false)} title="⚠️ Advertencia de Vencimiento y Mora" size="md">
        {moraEvaluationData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '12px', borderRadius: '8px', color: '#92400e' }}>
              <strong>Fecha de vencimiento superada:</strong> El día límite de pago era el {moraEvaluationData.cutoffDay} de cada mes. Se detectó un recargo sugerido del <strong>{moraEvaluationData.surchargePct}%</strong> ({formatCurrency(moraEvaluationData.surchargeAmount)}).
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '10px' }}>
              <Button type="button" variant="outline" onClick={handleWaiveMora}>Eximir / No Aplicar Recargo</Button>
              <Button type="button" variant="primary" onClick={handleApplyMora}>Aplicar Recargo y Agregar</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Arancel Extra / Imputado */}
      <Modal isOpen={isExtraConceptModalOpen} onClose={() => setIsExtraConceptModalOpen(false)} title="🏷 Agregar Arancel con Imputación">
        <form onSubmit={handleAddExtraItemSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px' }}>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Comisión Destino (Imputación Docente)</label>
            <select value={selectedCommissionId} onChange={(e) => setSelectedCommissionId(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <option value="">-- Sin Comisión Directa (Concepto General) --</option>
              {commissions.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.course?.name || 'S/C'})</option>)}
            </select>
          </div>
          <TwoCol>
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Mes Afectado</label>
              <input type="number" min="1" max="12" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            </div>
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Año Afectado</label>
              <input type="number" value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            </div>
          </TwoCol>
          <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Lista Precios Vigente</label>
            <select value={selectedPriceId} onChange={(e) => { setSelectedPriceId(e.target.value); setCustomConcept(''); setCustomAmount(''); }} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <option value="">-- Seleccionar --</option>
              {priceList.map((p) => <option key={p.id} value={p.id}>{p.itemType} {p.course ? `(${p.course.name})` : ''} - ${p.amount}</option>)}
            </select>
          </div>
          <div style={{ textAlign: 'center', fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>O Concepto Personalizado</div>
          <TwoCol>
            <Input label="Concepto Libre" placeholder="Ej: Libro / Certificado" value={customConcept} onChange={(e) => { setCustomConcept(e.target.value); setSelectedPriceId(''); }} />
            <Input label="Monto ($)" type="number" step="0.01" placeholder="0.00" value={customAmount} onChange={(e) => { setCustomAmount(e.target.value); setSelectedPriceId(''); }} />
          </TwoCol>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
            <Button type="button" variant="outline" onClick={() => setIsExtraConceptModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="primary">➕ Agregar al Recibo</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}