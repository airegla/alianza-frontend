import React, { useState, useEffect, useMemo } from 'react';
import {
  getDebtorsReport,
  getCashClosureHistory,
  getCurrentCashStatus,
  getCashReportByClosure,
  getReceipts,
} from '../api/financeApi';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { formatCurrency, formatDate } from '../utils/formatters';

// Utilidad para exportar matrices de datos a CSV (compatible con MS Excel en Español)
const exportToCSV = (filename, headers, rows) => {
  const csvContent =
    '\uFEFF' + // UTF-8 BOM para soporte de caracteres especiales (tildes, ñ)
    [headers.join(';'), ...rows.map((e) => e.map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`).join(';'))].join('\n');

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
  const [activeReportTab, setActiveReportTab] = useState('debtors'); // 'debtors' | 'cash' | 'income'

  // Reporte Deudores
  const [debtors, setDebtors] = useState([]);
  const [debtorSearch, setDebtorSearch] = useState('');

  // Reporte Caja / Arqueo
  const [closuresHistory, setClosuresHistory] = useState([]);
  const [selectedClosureId, setSelectedClosureId] = useState('CURRENT');
  const [cashReportData, setCashReportData] = useState(null);

  // Reporte Recaudación
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [receiptsReport, setReceiptsReport] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeReportTab === 'debtors') loadDebtors();
    if (activeReportTab === 'cash') loadCashData();
    if (activeReportTab === 'income') loadIncomeData();
  }, [activeReportTab]);

  useEffect(() => {
    if (activeReportTab === 'cash') {
      fetchCashReportDetails(selectedClosureId);
    }
  }, [selectedClosureId]);

  // 1. Cargar Deudores
  const loadDebtors = async () => {
    setLoading(true);
    try {
      const res = await getDebtorsReport();
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setDebtors(list);
    } catch (err) {
      console.error('Error al cargar reporte de deudores:', err);
    } finally {
      setLoading(false);
    }
  };

  // 2. Cargar Opciones de Caja
  const loadCashData = async () => {
    try {
      const historyRes = await getCashClosureHistory();
      const list = Array.isArray(historyRes?.data) ? historyRes.data : Array.isArray(historyRes) ? historyRes : [];
      setClosuresHistory(list);
      fetchCashReportDetails(selectedClosureId);
    } catch (err) {
      console.error('Error al cargar historial de cajas:', err);
    }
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
    } catch (err) {
      console.error('Error al cargar detalle de arqueo:', err);
    } finally {
      setLoading(false);
    }
  };

  // 3. Cargar Recaudación / Recibos
  const loadIncomeData = async () => {
    setLoading(true);
    try {
      const res = await getReceipts({ startDate, endDate });
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setReceiptsReport(list);
    } catch (err) {
      console.error('Error al cargar reporte de recibos:', err);
    } finally {
      setLoading(false);
    }
  };

  // --- EXPORTACIONES ---
  const handleExportDebtorsCSV = () => {
    const headers = ['ID Alumno', 'Apellido y Nombre', 'DNI', 'Email', 'Teléfono', 'Cuotas Pendientes', 'Deuda Total ($)'];
    const rows = filteredDebtors.map((d) => [
      d.id,
      d.fullName,
      d.dni,
      d.email,
      d.phone,
      d.pendingCount,
      d.balance.toFixed(2),
    ]);
    exportToCSV('Reporte_Saldos_Deudores', headers, rows);
  };

  const handleExportCashCSV = () => {
    if (!cashReportData) return;
    const headers = ['Fecha / Hora', 'Concepto / Operación', 'Medio de Pago', 'Tipo Movimiento', 'Monto ($)'];
    const rows = (cashReportData.movements || []).map((m) => [
      formatDate(m.createdAt),
      m.concept,
      m.paymentMethod,
      m.type,
      m.amount.toFixed(2),
    ]);
    exportToCSV(`Reporte_Arqueo_Caja_${selectedClosureId}`, headers, rows);
  };

  const handleExportIncomeCSV = () => {
    const headers = ['Nº Recibo', 'Fecha', 'Cliente / Alumno', 'DNI', 'Medio de Pago', 'Total ($)', 'Observaciones'];
    const rows = receiptsReport.map((r) => [
      r.receiptNumber,
      formatDate(r.issueDate),
      r.user ? `${r.user.lastName}, ${r.user.firstName}` : '-',
      r.user?.dni || 'S/D',
      r.paymentMethod,
      r.totalAmount.toFixed(2),
      r.notes || '-',
    ]);
    exportToCSV(`Reporte_Recaudacion_${startDate}_a_${endDate}`, headers, rows);
  };

  const handlePrint = () => {
    window.print();
  };

  // Filtros
  const filteredDebtors = useMemo(() => {
    return debtors.filter(
      (d) =>
        !debtorSearch ||
        d.fullName.toLowerCase().includes(debtorSearch.toLowerCase()) ||
        d.dni.includes(debtorSearch)
    );
  }, [debtors, debtorSearch]);

  const totalDebtorAmount = useMemo(() => {
    return filteredDebtors.reduce((acc, d) => acc + Number(d.balance || 0), 0);
  }, [filteredDebtors]);

  const totalIncomeAmount = useMemo(() => {
    return receiptsReport.reduce((acc, r) => acc + Number(r.totalAmount || 0), 0);
  }, [receiptsReport]);

  return (
    <div className="space-y-4">
      {/* Selector de tipo de reporte */}
      <div className="finance-tabs-bar subtabs print:hidden">
        <button
          className={`finance-tab-btn ${activeReportTab === 'debtors' ? 'active' : ''}`}
          onClick={() => setActiveReportTab('debtors')}
        >
          🔴 Planilla de Saldos Deudores y Morosidad
        </button>
        <button
          className={`finance-tab-btn ${activeReportTab === 'cash' ? 'active' : ''}`}
          onClick={() => setActiveReportTab('cash')}
        >
          📊 Informe de Arqueo y Cierre de Caja
        </button>
        <button
          className={`finance-tab-btn ${activeReportTab === 'income' ? 'active' : ''}`}
          onClick={() => setActiveReportTab('income')}
        >
          💵 Recaudación por Rango de Fechas
        </button>
      </div>

      {/* 1. REPORTE DE SALDOS DEUDORES */}
      {activeReportTab === 'debtors' && (
        <div className="finance-card space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2 print:hidden">
            <div className="filter-group">
              <input
                type="text"
                placeholder="🔍 Buscar alumno por nombre o DNI..."
                value={debtorSearch}
                onChange={(e) => setDebtorSearch(e.target.value)}
                className="filter-input w-72"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={handleExportDebtorsCSV}>
                📥 Exportar a Excel (CSV)
              </Button>
              <Button variant="primary" onClick={handlePrint}>
                🖨️ Imprimir / PDF
              </Button>
            </div>
          </div>

          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex justify-between items-center">
            <div>
              <span className="font-bold text-rose-900 text-xs block">Total de Alumnos con Saldo Pendiente</span>
              <span className="text-2xl font-black text-rose-700">{filteredDebtors.length} alumnos</span>
            </div>
            <div className="text-right">
              <span className="font-bold text-rose-900 text-xs block">Monto Consolidado de Deuda</span>
              <span className="text-2xl font-mono font-black text-rose-800">{formatCurrency(totalDebtorAmount)}</span>
            </div>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-900 text-sky-400 font-semibold">
              <tr>
                <th className="p-2.5">DNI</th>
                <th className="p-2.5">Alumno / Socio</th>
                <th className="p-2.5">Contacto</th>
                <th className="p-2.5 text-center">Cuotas Vencidas</th>
                <th className="p-2.5 text-right">Saldo Deudor ($)</th>
              </tr>
            </thead>
            <tbody>
              {filteredDebtors.length > 0 ? (
                filteredDebtors.map((d) => (
                  <tr key={d.id} className="border-b hover:bg-slate-50">
                    <td className="p-2.5 font-mono">{d.dni}</td>
                    <td className="p-2.5 font-bold text-slate-900">{d.fullName}</td>
                    <td className="p-2.5 text-slate-600">{d.phone} | {d.email}</td>
                    <td className="p-2.5 text-center">
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded font-bold">
                        {d.pendingCount} carg(s)
                      </span>
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-rose-700 text-sm">
                      {formatCurrency(d.balance)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-slate-400 italic">
                    {loading ? 'Cargando deudores...' : 'No se encontraron alumnos con saldos deudores pendientes.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. REPORTE DE ARQUEO DE CAJA */}
      {activeReportTab === 'cash' && (
        <div className="finance-card space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2 print:hidden">
            <div className="filter-group">
              <span>Seleccionar Caja / Turno:</span>
              <select
                value={selectedClosureId}
                onChange={(e) => setSelectedClosureId(e.target.value)}
                className="filter-select font-bold"
              >
                <option value="CURRENT">🟢 Caja Activa en Curso</option>
                {closuresHistory.map((c) => (
                  <option key={c.id} value={c.id}>
                    Cierre #{c.id} - {formatDate(c.openedAt)} ({c.status === 'CLOSED' ? 'Cerrada' : 'Abierta'})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <Button variant="secondary" onClick={handleExportCashCSV}>
                📥 Exportar Arqueo (CSV)
              </Button>
              <Button variant="primary" onClick={handlePrint}>
                🖨️ Imprimir Planilla de Arqueo
              </Button>
            </div>
          </div>

          {cashReportData && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-900 text-white rounded-lg">
                  <span className="text-[10px] text-sky-400 font-bold block">EFECTIVO ESPERADO</span>
                  <span className="text-xl font-mono font-bold text-emerald-400">
                    {formatCurrency(cashReportData.breakdown?.CASH || cashReportData.expectedCash || 0)}
                  </span>
                </div>

                <div className="p-3 bg-slate-100 border rounded-lg">
                  <span className="text-[10px] text-slate-500 font-bold block">TRANSFERENCIAS</span>
                  <span className="text-xl font-mono font-bold text-slate-800">
                    {formatCurrency(cashReportData.breakdown?.TRANSFER || 0)}
                  </span>
                </div>

                <div className="p-3 bg-slate-100 border rounded-lg">
                  <span className="text-[10px] text-slate-500 font-bold block">TARJETAS (DÉBITO / CRÉDITO)</span>
                  <span className="text-xl font-mono font-bold text-slate-800">
                    {formatCurrency((cashReportData.breakdown?.DEBIT_CARD || 0) + (cashReportData.breakdown?.CREDIT_CARD || 0))}
                  </span>
                </div>

                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
                  <span className="text-[10px] text-rose-800 font-bold block">EGRESOS / SALIDAS</span>
                  <span className="text-xl font-mono font-bold text-rose-700">
                    {formatCurrency(cashReportData.breakdown?.EXPENSES || cashReportData.totalExpenses || 0)}
                  </span>
                </div>
              </div>

              <div className="border-t pt-3">
                <h5 className="font-bold text-slate-800 text-xs mb-2">Detalle de Operaciones Auditoría de Caja</h5>
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-semibold">
                    <tr>
                      <th className="p-2 border-b">Fecha / Hora</th>
                      <th className="p-2 border-b">Concepto</th>
                      <th className="p-2 border-b">Medio Pago</th>
                      <th className="p-2 border-b text-right">Monto ($)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(cashReportData.movements || []).map((m) => (
                      <tr key={m.id} className="border-b">
                        <td className="p-2 font-mono text-slate-500">{formatDate(m.createdAt)}</td>
                        <td className="p-2 font-medium">{m.concept}</td>
                        <td className="p-2"><Badge variant="info">{m.paymentMethod}</Badge></td>
                        <td className={`p-2 text-right font-mono font-bold ${m.type === 'EXPENSE' ? 'text-rose-600' : 'text-emerald-700'}`}>
                          {m.type === 'EXPENSE' ? '-' : '+'}{formatCurrency(m.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. REPORTE DE RECAUDACIÓN POR RANGO DE FECHAS */}
      {activeReportTab === 'income' && (
        <div className="finance-card space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2 print:hidden">
            <div className="flex gap-3 items-center">
              <div className="filter-group">
                <span>Desde:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="filter-input"
                />
              </div>
              <div className="filter-group">
                <span>Hasta:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="filter-input"
                />
              </div>
              <Button variant="secondary" size="sm" onClick={loadIncomeData}>
                🔍 Filtrar
              </Button>
            </div>

            <div className="flex gap-2">
              <Button variant="secondary" onClick={handleExportIncomeCSV}>
                📥 Exportar a Excel (CSV)
              </Button>
              <Button variant="primary" onClick={handlePrint}>
                🖨️ Imprimir / PDF
              </Button>
            </div>
          </div>

          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex justify-between items-center">
            <div>
              <span className="font-bold text-emerald-900 text-xs block">Comprobantes Emitidos en el Período</span>
              <span className="text-2xl font-black text-emerald-700">{receiptsReport.length} recibos</span>
            </div>
            <div className="text-right">
              <span className="font-bold text-emerald-900 text-xs block">Recaudación Total Bruta</span>
              <span className="text-2xl font-mono font-black text-emerald-800">{formatCurrency(totalIncomeAmount)}</span>
            </div>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-900 text-sky-400 font-semibold">
              <tr>
                <th className="p-2.5">Nº Recibo</th>
                <th className="p-2.5">Fecha</th>
                <th className="p-2.5">Cliente / Alumno</th>
                <th className="p-2.5">Medio de Pago</th>
                <th className="p-2.5 text-right">Monto ($)</th>
              </tr>
            </thead>
            <tbody>
              {receiptsReport.length > 0 ? (
                receiptsReport.map((r) => (
                  <tr key={r.id} className="border-b hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-bold text-sky-700">{r.receiptNumber}</td>
                    <td className="p-2.5 font-mono">{formatDate(r.issueDate)}</td>
                    <td className="p-2.5 font-medium">{r.user ? `${r.user.lastName}, ${r.user.firstName}` : '-'}</td>
                    <td className="p-2.5"><Badge variant="info">{r.paymentMethod}</Badge></td>
                    <td className="p-2.5 text-right font-mono font-bold text-emerald-700">{formatCurrency(r.totalAmount)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-slate-400 italic">
                    No se encontraron comprobantes en el rango de fechas seleccionado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}