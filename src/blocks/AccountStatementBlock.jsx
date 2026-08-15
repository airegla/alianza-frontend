/**
 * Nombre: AccountStatementBlock.jsx
 * Ruta relativa: frontend/src/blocks/AccountStatementBlock.jsx
 * Descripción: Cta Cte admin con KPIs en 3 columnas y filtros en una fila nuevo estilo.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { getUsers } from '../api/userApi';
import { getAccountStatement, createDebit, issueReceipt, cancelAccountMovement } from '../api/financeApi';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { TwoCol, ThreeCol, OneLine, FormSection } from '../ui/FormLayout';
import { formatCurrency, formatDate } from '../utils/formatters';

const ITEMS_PER_PAGE = 10;

export default function AccountStatementBlock({ onReceiptIssued }) {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [statementData, setStatementData] = useState({ user:null, movements:[], balance:0 });
  const [loading, setLoading] = useState(false);
  const [selectedDebitIds, setSelectedDebitIds] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [isNewDebitModalOpen, setIsNewDebitModalOpen] = useState(false);
  const [creatingDebit, setCreatingDebit] = useState(false);
  const [newDebitForm, setNewDebitForm] = useState({ conceptCategory:'EXAM_DELF', customConcept:'', amount:'', dueDate:'' });
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [payForm, setPayForm] = useState({ paymentMethod:'CASH', globalAdjustment:0, adjustmentReason:'', remarks:'' });

  useEffect(()=>{ loadUsers(); }, []);
  useEffect(()=>{ if (selectedUserId) loadStatement(selectedUserId); }, [selectedUserId]);

  const loadUsers = async () => { try{ const res=await getUsers({ limit:200 }); const list=Array.isArray(res?.data)?res.data:Array.isArray(res)?res:[]; setUsers(list); if(list.length>0) setSelectedUserId(String(list[0].id)); } catch{} };
  const loadStatement = async (userId) => { setLoading(true); try{ const res=await getAccountStatement(userId); const data=res?.data||res||{ user:null, movements:[], balance:0 }; setStatementData(data); setSelectedDebitIds([]); } finally{ setLoading(false); } };

  const movements = statementData.movements||[];
  const pendingDebits = useMemo(()=> movements.filter((m)=> m.type==='DEBIT' && (m.status==='PENDING'||!m.status) && m.status!=='PAID' && m.status!=='CANCELLED'), [movements]);
  const totalPendingBalance = useMemo(()=> pendingDebits.reduce((acc,m)=>acc+Number(m.amount||0),0), [pendingDebits]);
  const totalPaid = useMemo(()=> movements.filter((m)=> m.status==='PAID'||m.type==='CREDIT').reduce((acc,m)=>acc+Number(m.amount||0),0), [movements]);

  const handleToggleSelectDebit = (id) => setSelectedDebitIds((prev)=> prev.includes(id)? prev.filter((i)=>i!==id):[...prev,id]);
  const handleSelectAllPending = () => { if (selectedDebitIds.length===pendingDebits.length) setSelectedDebitIds([]); else setSelectedDebitIds(pendingDebits.map((m)=>m.id)); };
  const selectedItemsToPay = useMemo(()=> movements.filter((m)=> selectedDebitIds.includes(m.id)), [movements, selectedDebitIds]);
  const selectedSubtotal = useMemo(()=> selectedItemsToPay.reduce((acc,m)=>acc+Number(m.amount||0),0), [selectedItemsToPay]);
  const grandTotalToPay = selectedSubtotal + Number(payForm.globalAdjustment||0);

  const getCategoryLabel = (cat) => { switch(cat){ case 'EXAM_DELF': return 'Derecho Examen DELF/DALF'; case 'WORKSHOP': return 'Taller / Seminario'; case 'MATERIALS': return 'Material Didáctico'; case 'ENROLLMENT': return 'Matrícula Anual'; case 'MONTHLY_FEE': return 'Cuota Mensual'; default: return 'Cargo Varios'; } };

  const handleCreateDebitSubmit = async (e) => {
    e.preventDefault(); if(!newDebitForm.amount || Number(newDebitForm.amount)<=0) return alert('Monto >0'); const finalConcept = newDebitForm.conceptCategory==='CUSTOM'? newDebitForm.customConcept : `${getCategoryLabel(newDebitForm.conceptCategory)}${newDebitForm.customConcept? ` - ${newDebitForm.customConcept}`:''}`;
    setCreatingDebit(true); try{ await createDebit({ userId:Number(selectedUserId), concept:finalConcept, amount:Number(newDebitForm.amount), dueDate:newDebitForm.dueDate||null }); alert('¡Cargo agregado!'); setIsNewDebitModalOpen(false); setNewDebitForm({ conceptCategory:'EXAM_DELF', customConcept:'', amount:'', dueDate:'' }); loadStatement(selectedUserId); } catch{ alert('Error cargo'); } finally{ setCreatingDebit(false); }
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault(); if(selectedDebitIds.length===0) return alert('No hay cargos'); if(grandTotalToPay<=0) return alert('Total >0'); if(Number(payForm.globalAdjustment)!==0 && !payForm.adjustmentReason.trim()) return alert('Motivo ajuste requerido');
    setProcessingPayment(true); try{ const receiptItems=selectedItemsToPay.map((m)=>({ accountMovementId:m.id, concept:m.concept, baseAmount:Number(m.amount), finalAmount:Number(m.amount) })); await issueReceipt({ userId:Number(selectedUserId), paymentMethod:payForm.paymentMethod, items:receiptItems, globalAdjustment:Number(payForm.globalAdjustment), adjustmentReason: Number(payForm.globalAdjustment)!==0? payForm.adjustmentReason:null, remarks:payForm.remarks }); alert('🧾 ¡Cobro procesado!'); setIsPayModalOpen(false); setSelectedDebitIds([]); loadStatement(selectedUserId); if(onReceiptIssued) onReceiptIssued(); } catch{ alert('Error cobro'); } finally{ setProcessingPayment(false); }
  };

  const handleCancelDebit = async (movement) => { if(window.confirm(`¿Anular "${movement.concept}" por ${formatCurrency(movement.amount)}?`)){ try{ await cancelAccountMovement(movement.id); alert('Anulado'); loadStatement(selectedUserId); } catch{ alert('Error anular'); } } };

  const filteredMovements = useMemo(()=> movements.filter((m)=>{ if(filterStatus==='ALL') return true; const currentStatus=m.status || (m.type==='DEBIT'? 'PENDING':'PAID'); return currentStatus===filterStatus; }), [movements, filterStatus]);
  const paginatedMovements = useMemo(()=>{ const start=(currentPage-1)*ITEMS_PER_PAGE; return filteredMovements.slice(start, start+ITEMS_PER_PAGE); }, [filteredMovements, currentPage]);
  const totalPages = Math.ceil(filteredMovements.length/ITEMS_PER_PAGE)||1;

  const renderStatusBadge = (status, type) => { const actual=status||(type==='DEBIT'? 'PENDING':'PAID'); switch(actual){ case 'PAID': return <Badge variant="success" showDot>SALDADO</Badge>; case 'PENDING': return <Badge variant="danger" showDot>DEUDA</Badge>; case 'CANCELLED': return <Badge variant="neutral" showDot>ANULADO</Badge>; default: return <Badge variant="info" showDot>{actual}</Badge>; } };

  const columns = [
    { key:'select', label:<input type="checkbox" checked={pendingDebits.length>0 && selectedDebitIds.length===pendingDebits.length} onChange={handleSelectAllPending} disabled={pendingDebits.length===0} style={{ width:'16px', height:'16px', cursor:'pointer' }} />, render:(row)=> row.type==='DEBIT' && (row.status==='PENDING'||!row.status)? <input type="checkbox" checked={selectedDebitIds.includes(row.id)} onChange={()=>handleToggleSelectDebit(row.id)} style={{ width:'16px', height:'16px', cursor:'pointer' }} />:null },
    { key:'createdAt', label:'Fecha Emisión', render:(row)=> formatDate(row.createdAt) },
    { key:'concept', label:'Concepto', render:(row)=> <div><strong style={{ color:'#0f172a', display:'block' }}>{row.concept}</strong>{row.dueDate && <span style={{ fontSize:'11px', color:'#64748b' }}>Venc: {formatDate(row.dueDate)}</span>}</div> },
    { key:'amount', label:'Monto ($)', align:'right', render:(row)=> <span style={{ fontFamily:'monospace', fontWeight:700, color: row.type==='DEBIT'? '#0f172a':'#059669' }}>{formatCurrency(row.amount)}</span> },
    { key:'status', label:'Estado', render:(row)=> renderStatusBadge(row.status, row.type) },
    { key:'actions', label:'Acción', align:'right', render:(row)=> <div style={{ display:'flex', justifyContent:'flex-end' }}>{row.type==='DEBIT' && (row.status==='PENDING'||!row.status) && <Button size="sm" variant="danger" onClick={()=>handleCancelDebit(row)}>🚫 Anular</Button>}</div> },
  ];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
      <FormSection title="Selección Alumno / Socio" icon="👤">
        <TwoCol>
          <div><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Buscar Alumno por Nombre o DNI</label><select value={selectedUserId} onChange={(e)=>setSelectedUserId(e.target.value)} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1', fontWeight:700 }}>{users.map((u)=><option key={u.id} value={u.id}>{u.lastName}, {u.firstName} (DNI: {u.dni||'S/D'})</option>)}</select></div>
          <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'flex-end' }}><Button variant="outline" size="sm" onClick={()=>setIsNewDebitModalOpen(true)}>➕ Asignar Cargo Extraordinario</Button></div>
        </TwoCol>
      </FormSection>

      <ThreeCol gap={12}>
        <div style={{ border:'1px solid #fecdd3', background:'#fff1f2', padding:'14px', borderRadius:'12px' }}><span style={{ fontSize:'10px', fontWeight:700, textTransform:'uppercase', color:'#9f1239' }}>🔴 Saldo Deudor Total</span><div style={{ fontSize:'20px', fontFamily:'monospace', fontWeight:900, color:'#e11d48' }}>{formatCurrency(totalPendingBalance)}</div></div>
        <div style={{ border:'1px solid #e2e8f0', background:'#fff', padding:'14px', borderRadius:'12px' }}><span style={{ fontSize:'10px', fontWeight:700, textTransform:'uppercase', color:'#64748b' }}>📋 Cuotas Pendientes</span><div style={{ fontSize:'20px', fontWeight:900 }}>{pendingDebits.length}</div></div>
        <div style={{ border:'1px solid #bbf7d0', background:'#f0fdf4', padding:'14px', borderRadius:'12px' }}><span style={{ fontSize:'10px', fontWeight:700, textTransform:'uppercase', color:'#15803d' }}>🟢 Total Saldado</span><div style={{ fontSize:'20px', fontFamily:'monospace', fontWeight:900, color:'#059669' }}>{formatCurrency(totalPaid)}</div></div>
      </ThreeCol>

      {selectedDebitIds.length>0 && (
        <div style={{ background:'#f0f9ff', border:'2px solid #7dd3fc', padding:'12px', borderRadius:'12px', display:'flex', justifyContent:'space-between', alignItems:'center', gap:'8px', flexWrap:'wrap' }}>
          <div><span style={{ fontSize:'11px', fontWeight:700, color:'#0369a1', textTransform:'uppercase' }}>{selectedDebitIds.length} cargo(s) seleccionado(s)</span><div style={{ fontFamily:'monospace', fontWeight:900, fontSize:'14px', color:'#0c4a6e' }}>Subtotal: {formatCurrency(selectedSubtotal)}</div></div>
          <Button variant="primary" onClick={()=>setIsPayModalOpen(true)}>💳 Cobrar Selección en Ventanilla</Button>
        </div>
      )}

      <FormSection title="Movimientos Cta Cte" icon="💳">
        <OneLine><div style={{ display:'flex', gap:'8px', alignItems:'center' }}><span style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Filtrar por Estado:</span><select value={filterStatus} onChange={(e)=>{ setFilterStatus(e.target.value); setCurrentPage(1); }} style={{ padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1' }}><option value="ALL">Todos</option><option value="PENDING">Pendientes (Deuda)</option><option value="PAID">Saldados</option><option value="CANCELLED">Anulados</option></select></div></OneLine>
        <div style={{ marginTop:'12px' }}><Table columns={columns} data={paginatedMovements} loading={loading} emptyMessage="No hay movimientos para este usuario." /></div>
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:'8px', fontSize:'12px' }}><span>Página {currentPage}/{totalPages} ({filteredMovements.length} mov)</span><div style={{ display:'flex', gap:'6px' }}><Button size="sm" variant="outline" disabled={currentPage===1} onClick={()=>setCurrentPage(p=>p-1)}>Anterior</Button><Button size="sm" variant="outline" disabled={currentPage===totalPages} onClick={()=>setCurrentPage(p=>p+1)}>Siguiente</Button></div></div>
      </FormSection>

      <Modal isOpen={isNewDebitModalOpen} onClose={()=>setIsNewDebitModalOpen(false)} title="Generar Cargo Extraordinario a Cta Cte">
        <form onSubmit={handleCreateDebitSubmit} style={{ display:'flex', flexDirection:'column', gap:'12px', fontSize:'12px' }}>
          <FormSection title="Cargo" icon="➕">
            <div><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Categoría</label><select value={newDebitForm.conceptCategory} onChange={(e)=>setNewDebitForm({...newDebitForm, conceptCategory:e.target.value})} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1' }}><option value="EXAM_DELF">Derecho Examen DELF/DALF</option><option value="WORKSHOP">Taller / Seminario</option><option value="MATERIALS">Material Didáctico</option><option value="ENROLLMENT">Matrícula Anual</option><option value="MONTHLY_FEE">Cuota Mensual</option><option value="CUSTOM">Otro / Personalizado</option></select></div>
            <div style={{ height:'8px' }} />
            <Input label="Detalle / Observación" placeholder="Ej: Examen B2 Noviembre" value={newDebitForm.customConcept} onChange={(e)=>setNewDebitForm({...newDebitForm, customConcept:e.target.value})} />
            <div style={{ height:'8px' }} />
            <TwoCol><Input label="Monto ($)" type="number" step="0.01" placeholder="0.00" value={newDebitForm.amount} onChange={(e)=>setNewDebitForm({...newDebitForm, amount:e.target.value})} required /><Input label="Vencimiento" type="date" value={newDebitForm.dueDate} onChange={(e)=>setNewDebitForm({...newDebitForm, dueDate:e.target.value})} /></TwoCol>
          </FormSection>
          <div style={{ display:'flex', justifyContent:'flex-end', gap:'8px', borderTop:'1px solid #e2e8f0', paddingTop:'12px' }}><Button type="button" variant="outline" onClick={()=>setIsNewDebitModalOpen(false)}>Cancelar</Button><Button type="submit" variant="primary" isLoading={creatingDebit}>💾 Guardar y Asignar Deuda</Button></div>
        </form>
      </Modal>

      <Modal isOpen={isPayModalOpen} onClose={()=>setIsPayModalOpen(false)} title="Cobro Cuotas Seleccionadas">
        <form onSubmit={handlePaySubmit} style={{ display:'flex', flexDirection:'column', gap:'12px', fontSize:'12px' }}>
          <div style={{ background:'#0f172a', color:'#fff', padding:'12px', borderRadius:'10px' }}><span style={{ color:'#38bdf8', fontWeight:700, fontSize:'11px', textTransform:'uppercase' }}>Resumen Ítems a Cobrar ({selectedDebitIds.length})</span><div style={{ maxHeight:'120px', overflowY:'auto', marginTop:'8px', display:'flex', flexDirection:'column', gap:'4px' }}>{selectedItemsToPay.map((item)=><div key={item.id} style={{ display:'flex', justifyContent:'space-between', fontSize:'11px', borderBottom:'1px solid #1e293b', paddingBottom:'4px' }}><span>{item.concept}</span><span style={{ fontFamily:'monospace', fontWeight:700 }}>{formatCurrency(item.amount)}</span></div>)}</div></div>
          <TwoCol><div><label style={{ fontSize:'11px', fontWeight:700, textTransform:'uppercase' }}>Medio Pago</label><select value={payForm.paymentMethod} onChange={(e)=>setPayForm({...payForm, paymentMethod:e.target.value})} style={{ width:'100%', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1', fontWeight:700 }}><option value="CASH">💵 Efectivo</option><option value="TRANSFER">🏦 Transferencia</option><option value="DEBIT_CARD">💳 Débito</option><option value="CREDIT_CARD">💳 Crédito</option></select></div><Input label="Ajuste Global ($)" type="number" step="0.01" placeholder="Ej: -200" value={payForm.globalAdjustment} onChange={(e)=>setPayForm({...payForm, globalAdjustment:e.target.value})} /></TwoCol>
          {Number(payForm.globalAdjustment)!==0 && <Input label="Motivo Ajuste (Auditoría)" placeholder="Ej: Beca 10%" value={payForm.adjustmentReason} onChange={(e)=>setPayForm({...payForm, adjustmentReason:e.target.value})} required />}
          <Input label="Observaciones" placeholder="Ej: Pago en 2 cuotas" value={payForm.remarks} onChange={(e)=>setPayForm({...payForm, remarks:e.target.value})} />
          <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', padding:'12px', borderRadius:'10px', display:'flex', justifyContent:'space-between', fontWeight:800 }}><span>TOTAL A COBRAR:</span><span style={{ fontFamily:'monospace', color:'#059669', fontSize:'16px' }}>{formatCurrency(grandTotalToPay)}</span></div>
          <div style={{ display:'flex', justifyContent:'flex-end', gap:'8px', borderTop:'1px solid #e2e8f0', paddingTop:'12px' }}><Button type="button" variant="outline" onClick={()=>setIsPayModalOpen(false)}>Cancelar</Button><Button type="submit" variant="primary" isLoading={processingPayment}>🧾 Confirmar Cobro y Emitir Recibo</Button></div>
        </form>
      </Modal>
    </div>
  );
}
