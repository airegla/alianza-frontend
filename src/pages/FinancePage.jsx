import React, { useState, useEffect } from 'react';
import '../styles/FinancePage.css';
import AccountStatementBlock from '../blocks/AccountStatementBlock';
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

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState('receipts');

  const [receipts, setReceipts] = useState([]);
  const [prices, setPrices] = useState([]);
  const [courses, setCourses] = useState([]);
  const [cashStatus, setCashStatus] = useState(null);
  const [closureHistory, setClosureHistory] = useState([]);
  const [systemParams, setSystemParams] = useState({});

  useEffect(() => {
    fetchData();
  }, [activeTab]);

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
      const [pRes, crsRes] = await Promise.all([
        getPrices().catch(() => []),
        getCourses().catch(() => []),
      ]);
      setPrices(Array.isArray(pRes?.data) ? pRes.data : Array.isArray(pRes) ? pRes : []);
      setCourses(Array.isArray(crsRes) ? crsRes : crsRes?.data || []);
    } else if (activeTab === 'params') {
      const pRes = await getSystemParameters().catch(() => null);
      const dataObj = pRes?.data || pRes || {};
      setSystemParams(dataObj);
    }
  };

  return (
    <div className="finance-page container">
      <div className="page-header">
        <div>
          <h2>Módulo Financiero y Recaudación</h2>
          <p className="subtitle">Gestión integral de Cta Cte, Arqueo de Caja, Aranceles y Parámetros</p>
        </div>
      </div>

      <div className="finance-tabs-bar">
        <button className={`finance-tab-btn ${activeTab === 'receipts' ? 'active' : ''}`} onClick={() => setActiveTab('receipts')}>
          💵 Ventanilla / Cobro
        </button>
        <button className={`finance-tab-btn ${activeTab === 'arqueo' ? 'active' : ''}`} onClick={() => setActiveTab('arqueo')}>
          📊 Arqueo de Caja Diario
        </button>
        <button
  className={`finance-tab-btn ${activeTab === 'accountStatement' ? 'active' : ''}`}
  onClick={() => setActiveTab('accountStatement')}
>
  💳 Cuentas Corrientes
</button>
        <button className={`finance-tab-btn ${activeTab === 'prices' ? 'active' : ''}`} onClick={() => setActiveTab('prices')}>
          🏷 Lista de Precios
        </button>
        <button className={`finance-tab-btn ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>
          📥 Reportes
        </button>
        <button className={`finance-tab-btn ${activeTab === 'params' ? 'active' : ''}`} onClick={() => setActiveTab('params')}>
          ⚙️ Parámetros
        </button>
      </div>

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
{activeTab === 'accountStatement' && (
  <AccountStatementBlock onReceiptIssued={() => fetchData()} />
)}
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
  );
}