/**
 * Nombre: FinancePage.jsx
 * Ruta relativa: frontend/src/pages/FinancePage.jsx
 * Descripción: Módulo Financiero con pasaje de parámetros al formulario de recibos.
 */

import React, { useState, useEffect } from 'react';
import AccountStatementBlock from '../blocks/AccountStatementBlock';
import FeeGeneratorBlock from '../blocks/FeeGeneratorBlock';
import {
  getReceipts,
  getPrices,
  createPriceItem,
  updatePriceItem,
  deletePriceItem,
  bulkUpdatePrices,
  getCurrentCashStatus,
  createCashMovement,
  closeCashRegister,
  getCashClosureHistory,
  updateReceiptPaymentMethod,
  getSystemParameters,
  updateSystemParameters,
} from '../api/financeApi';
import { getCourses } from '../api/academicApi';
import ReceiptFormBlock from '../blocks/ReceiptFormBlock';
import PriceListBlock from '../blocks/PriceListBlock';
import ArqueoBlock from '../blocks/ArqueoBlock';
import ReportExportBlock from '../blocks/ReportExportBlock';
import ParamsBlock from '../blocks/ParamsBlock';
import { OneLine } from '../ui/FormLayout';

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState('receipts');
  const [receipts, setReceipts] = useState([]);
  const [prices, setPrices] = useState([]);
  const [courses, setCourses] = useState([]);
  const [cashStatus, setCashStatus] = useState(null);
  const [closureHistory, setClosureHistory] = useState([]);
  const [systemParams, setSystemParams] = useState({});

  useEffect(() => { fetchData(); }, [activeTab]);

  const fetchData = async () => {
    if (activeTab === 'receipts' || activeTab === 'arqueo') {
      const [rRes, cRes, hRes] = await Promise.all([
        getReceipts().catch(() => []),
        getCurrentCashStatus().catch(() => null),
        getCashClosureHistory().catch(() => []),
      ]);
      setReceipts(Array.isArray(rRes?.data) ? rRes.data : Array.isArray(rRes) ? rRes : []);
      setCashStatus(cRes?.data || cRes);
      setClosureHistory(Array.isArray(hRes?.data) ? hRes.data : Array.isArray(hRes) ? hRes : []);
    } else if (activeTab === 'prices') {
      const [pRes, crsRes] = await Promise.all([getPrices().catch(() => []), getCourses().catch(() => [])]);
      setPrices(Array.isArray(pRes?.data) ? pRes.data : Array.isArray(pRes) ? pRes : []);
      setCourses(Array.isArray(crsRes) ? crsRes : crsRes?.data || []);
    } else if (activeTab === 'params') {
      const pRes = await getSystemParameters().catch(() => null);
      setSystemParams(pRes?.data || pRes || {});
    }
  };

  const tabs = [
    { k: 'receipts', l: '💵 Ventanilla / Cobro' },
    { k: 'arqueo', l: '📊 Arqueo Diario' },
    { k: 'accountStatement', l: '💳 Ctas Ctes' },
    { k: 'generator', l: '⚡ Generar Cuotas' },
    { k: 'prices', l: '🏷 Precios' },
    { k: 'reports', l: '📥 Reportes' },
    { k: 'params', l: '⚙ Parámetros' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Módulo Financiero y Recaudación</h2>
        <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Cta Cte, Caja, Cuotas, Aranceles y Parámetros</p>
      </div>

      <OneLine gap={8}>
        {tabs.map((t) => (
          <button
            key={t.k}
            onClick={() => setActiveTab(t.k)}
            style={{
              flex: '0 0 auto',
              padding: '8px 14px',
              borderRadius: '999px',
              border: '1px solid #cbd5e1',
              background: activeTab === t.k ? '#0f172a' : '#fff',
              color: activeTab === t.k ? '#38bdf8' : '#334155',
              fontWeight: 700,
              fontSize: '12px',
              whiteSpace: 'nowrap',
            }}
          >
            {t.l}
          </button>
        ))}
      </OneLine>

      <div>
        {activeTab === 'receipts' && <ReceiptFormBlock onSuccess={() => setActiveTab('arqueo')} />}
        {activeTab === 'arqueo' && (
          <ArqueoBlock
            cashStatus={cashStatus}
            receipts={receipts}
            closureHistory={closureHistory}
            onNewMovement={async (data) => { await createCashMovement(data); fetchData(); }}
            onCloseCash={async (actualCash) => { await closeCashRegister({ actualCash }); fetchData(); }}
            onUpdateReceiptPayment={async (id, method) => { await updateReceiptPaymentMethod(id, method); fetchData(); }}
          />
        )}
        {activeTab === 'accountStatement' && <AccountStatementBlock onReceiptIssued={() => fetchData()} />}
        {activeTab === 'generator' && <FeeGeneratorBlock onSuccess={() => fetchData()} />}
        {activeTab === 'prices' && (
          <PriceListBlock
            prices={prices}
            courses={courses}
            onSave={async (data, mode, id) => {
              if (mode === 'CREATE') await createPriceItem(data);
              else await updatePriceItem(id, data);
              fetchData();
            }}
            onDelete={async (id) => { await deletePriceItem(id); fetchData(); }}
            onBulkImport={async (items) => { await bulkUpdatePrices(items); fetchData(); }}
          />
        )}
        {activeTab === 'reports' && <ReportExportBlock />}
        {activeTab === 'params' && (
          <ParamsBlock
            initialParams={systemParams}
            onSave={async (updatedParams) => {
              await updateSystemParameters(updatedParams);
              fetchData();
            }}
          />
        )}
      </div>
    </div>
  );
}