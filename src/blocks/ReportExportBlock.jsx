/**
 * Archivo: frontend/src/blocks/ReportExportBlock.jsx
 * Descripción: Exportación de reportes con paginación integrada en la subsolapa de deudores.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { getDebtorsReport, getCashClosureHistory, getCurrentCashStatus, getCashReportByClosure, getReceipts } from '../api/financeApi';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { TwoCol, ThreeCol, OneLine, FormSection } from '../ui/FormLayout';
import { formatCurrency, formatDate } from '../utils/formatters';

const ITEMS_PER_PAGE = 10;

const exportToCSV = (filename, headers, rows) => {
  const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((e) => e.map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`).join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export default function ReportExportBlock() {
  const [activeReportTab, setActiveReportTab] = useState('debtors');
  const [debtors, setDebtors] = useState([]);
  const [debtorSearch, setDebtorSearch] = useState('');
  const [debtorPage, setDebtorPage] = useState(1);

  const [closuresHistory, setClosuresHistory] = useState([]);
  const [selectedClosureId, setSelectedClosureId] = useState('CURRENT');
  const [cashReportData, setCashReportData] = useState(null);

  const [startDate, setStartDate] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0]; });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [receiptsReport, setReceiptsReport] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeReportTab === 'debtors') loadDebtors();
    if (activeReportTab === 'cash') loadCashData();
    if (activeReportTab === 'income') loadIncomeData();
  }, [activeReportTab]);

  useEffect(() => {
    if (activeReportTab === 'cash') fetchCashReportDetails(selectedClosureId);
  }, [selectedClosureId]);

  const loadDebtors = async () => {
    setLoading(true);
    try {
      const res = await getDebtorsReport();
      setDebtors(Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
    } finally {
      setLoading(false);
    }
  };

  const loadCashData = async () => {
    try {
      const historyRes = await getCashClosureHistory();
      setClosuresHistory(Array.isArray(historyRes?.data) ? historyRes.data : Array.isArray(historyRes) ? historyRes : []);
      fetchCashReportDetails(selectedClosureId);
    } catch {}
  };

  const fetchCashReportDetails = async (closureId) => {
    setLoading(true);
    try {
      if (closureId === 'CURRENT') {
        const res = await getCurrentCashStatus();
        setCashReportData(res?.data || res);
      } else {
        const res = await getCashReportByClosure(closureId);
        setCashReportData(res?.data || res);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadIncomeData = async () => {
    setLoading(true);
    try {
      const res = await getReceipts({ startDate, endDate });
      setReceiptsReport(Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
    } finally {
      setLoading(false);
    }
  };

  const filteredDebtors = useMemo(() => debtors.filter((d) => !debtorSearch || d.fullName.toLowerCase().includes(debtorSearch.toLowerCase()) || d.dni.includes(debtorSearch)), [debtors, debtorSearch]);
  
  const totalDebtorPages = Math.ceil(filteredDebtors.length / ITEMS_PER_PAGE) || 1;
  const paginatedDebtors = useMemo(() => {
    const start = (debtorPage - 1) * ITEMS_PER_PAGE;
    return filteredDebtors.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredDebtors, debtorPage]);

  const totalDebtorAmount = useMemo(() => filteredDebtors.reduce((acc, d) => acc + Number(d.balance || 0), 0), [filteredDebtors]);
  const totalIncomeAmount = useMemo(() => receiptsReport.reduce((acc, r) => acc + Number(r.totalAmount || 0), 0), [receiptsReport]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
      <OneLine gap={8}>
        {[{ k: 'debtors', l: '🔴 Deudores' }, { k: 'cash', l: '📊 Arqueo Caja' }, { k: 'income', l: '💵 Recaudación' }].map(t => (
          <button key={t.k} onClick={() => setActiveReportTab(t.k)} style={{ flex: '0 0 auto', padding: '8px 14px', borderRadius: '999px', border: '1px solid #cbd5e1', background: activeReportTab === t.k ? '#0f172a' : '#fff', color: activeReportTab === t.k ? '#38bdf8' : '#334155', fontWeight: 700, fontSize: '12px' }}>
            {t.l}
          </button>
        ))}
      </OneLine>

      {activeReportTab === 'debtors' && (
        <FormSection title="Saldos Deudores y Morosidad" icon="🔴">
          <TwoCol>
            <div style={{ padding: '12px', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '12px' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#9f1239' }}>Alumnos con Saldo</span>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#be123c' }}>{filteredDebtors.length} alumnos</div>
            </div>
            <div style={{ padding: '12px', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '12px', textAlign: 'right' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#9f1239' }}>Monto Deuda Consolidada</span>
              <div style={{ fontSize: '20px', fontFamily: 'monospace', fontWeight: 900, color: '#9f1239' }}>{formatCurrency(totalDebtorAmount)}</div>
            </div>
          </TwoCol>
          <div style={{ height: '12px' }} />
          <OneLine>
            <Input placeholder="🔍 Buscar alumno por nombre o DNI..." value={debtorSearch} onChange={(e) => { setDebtorSearch(e.target.value); setDebtorPage(1); }} />
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
              <Button variant="outline" size="sm" onClick={() => { const headers = ['ID', 'Apellido y Nombre', 'DNI', 'Email', 'Tel', 'Cuotas', 'Deuda']; const rows = filteredDebtors.map((d) => [d.id, d.fullName, d.dni, d.email, d.phone, d.pendingCount, d.balance.toFixed(2)]); exportToCSV('Reporte_Deudores', headers, rows); }}>
                📥 CSV
              </Button>
              <Button variant="primary" size="sm" onClick={() => window.print()}>🖨 Imprimir</Button>
            </div>
          </OneLine>
          <div style={{ marginTop: '12px', border: '1px solid #e2e8f0', borderRadius: '10px', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: '#0f172a', color: '#38bdf8', fontSize: '11px', textTransform: 'uppercase' }}>
                <tr>
                  <th style={{ padding: '8px' }}>DNI</th>
                  <th style={{ padding: '8px' }}>Alumno</th>
                  <th style={{ padding: '8px' }}>Contacto</th>
                  <th style={{ padding: '8px', textAlign: 'center' }}>Cuotas</th>
                  <th style={{ padding: '8px', textAlign: 'right' }}>Deuda</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDebtors.length > 0 ? (
                  paginatedDebtors.map((d) => (
                    <tr key={d.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: 600 }}>{d.dni}</td>
                      <td style={{ padding: '8px', fontWeight: 700 }}>{d.fullName}</td>
                      <td style={{ padding: '8px', fontFamily: 'monospace', color: '#64748b' }}>{d.phone} | {d.email}</td>
                      <td style={{ padding: '8px', textAlign: 'center' }}><Badge variant="danger" showDot>{d.pendingCount}</Badge></td>
                      <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: '#e11d48' }}>{formatCurrency(d.balance)}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={5} style={{ padding: '16px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic' }}>Sin alumnos deudores.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Paginador */}
          {totalDebtorPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', fontSize: '12px' }}>
              <span style={{ color: '#64748b' }}>Página {debtorPage} de {totalDebtorPages} ({filteredDebtors.length} alumnos)</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <Button size="sm" variant="outline" disabled={debtorPage === 1} onClick={() => setDebtorPage((p) => Math.max(1, p - 1))}>
                  ◀ Anterior
                </Button>
                <Button size="sm" variant="outline" disabled={debtorPage === totalDebtorPages} onClick={() => setDebtorPage((p) => Math.min(totalDebtorPages, p + 1))}>
                  Siguiente ▶
                </Button>
              </div>
            </div>
          )}
        </FormSection>
      )}

      {activeReportTab === 'cash' && (
        <FormSection title="Informe Arqueo y Cierre Caja" icon="📊">
          <OneLine>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Caja:</span>
              <select value={selectedClosureId} onChange={(e) => setSelectedClosureId(e.target.value)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 700 }}>
                <option value="CURRENT">🟢 Activa en Curso</option>
                {closuresHistory.map((c) => <option key={c.id} value={c.id}>Cierre #{c.id} - {formatDate(c.openedAt)}</option>)}
              </select>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
              <Button variant="outline" size="sm" onClick={() => { if (!cashReportData) return; const headers = ['Fecha', 'Concepto', 'Medio', 'Tipo', 'Monto']; const rows = (cashReportData.movements || []).map((m) => [formatDate(m.createdAt), m.concept, m.paymentMethod, m.type, m.amount.toFixed(2)]); exportToCSV(`Arqueo_${selectedClosureId}`, headers, rows); }}>
                📥 CSV
              </Button>
              <Button variant="primary" size="sm" onClick={() => window.print()}>🖨 Imprimir</Button>
            </div>
          </OneLine>
          {cashReportData && (
            <div style={{ marginTop: '12px' }}>
              <ThreeCol>
                <div style={{ padding: '12px', background: '#0f172a', color: '#fff', borderRadius: '12px' }}>
                  <span style={{ fontSize: '10px', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>Efectivo Esperado</span>
                  <div style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '16px', color: '#34d399' }}>{formatCurrency(cashReportData.breakdown?.CASH || cashReportData.expectedCash || 0)}</div>
                </div>
                <div style={{ padding: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Transferencias</span>
                  <div style={{ fontFamily: 'monospace', fontWeight: 800 }}>{formatCurrency(cashReportData.breakdown?.TRANSFER || 0)}</div>
                </div>
                <div style={{ padding: '12px', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '12px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#9f1239' }}>Egresos</span>
                  <div style={{ fontFamily: 'monospace', fontWeight: 800, color: '#e11d48' }}>{formatCurrency(cashReportData.breakdown?.EXPENSES || 0)}</div>
                </div>
              </ThreeCol>
            </div>
          )}
        </FormSection>
      )}

      {activeReportTab === 'income' && (
        <FormSection title="Recaudación por Rango Fechas" icon="💵">
          <TwoCol>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ flex: 1 }}><label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Desde</label><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></div>
              <div style={{ flex: 1 }}><label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Hasta</label><Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
              <Button variant="outline" size="sm" onClick={loadIncomeData}>🔍 Filtrar</Button>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
                <span style={{ fontFamily: 'monospace', fontWeight: 800 }}>{formatCurrency(totalIncomeAmount)} en {receiptsReport.length} recibos</span>
                <Button variant="outline" size="sm" onClick={() => { const headers = ['Nº Recibo', 'Fecha', 'Cliente', 'DNI', 'Pago', 'Total']; const rows = receiptsReport.map((r) => [r.receiptNumber, formatDate(r.issueDate), r.user ? `${r.user.lastName}, ${r.user.firstName}` : '-', r.user?.dni || '', r.paymentMethod, r.totalAmount.toFixed(2)]); exportToCSV(`Recaudacion_${startDate}_${endDate}`, headers, rows); }}>
                  📥 CSV
                </Button>
                <Button variant="primary" size="sm" onClick={() => window.print()}>🖨 Imprimir</Button>
              </div>
            </div>
          </TwoCol>
        </FormSection>
      )}
    </div>
  );
}