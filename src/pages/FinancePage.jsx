/**
 * Nombre: FinancePage.jsx
 * Ruta relativa: frontend/src/pages/FinancePage.jsx
 * Descripción: Módulo Financiero con subtabs estilizados, emisión/histórico de recibos con Rollback y generador de cuotas/matrículas.
 */

import React, { useState, useEffect } from 'react';
import AccountStatementBlock from '../blocks/AccountStatementBlock';
import FeeGeneratorBlock from '../blocks/FeeGeneratorBlock';
import FeeHistoryBlock from '../blocks/FeeHistoryBlock';
import {
  getReceipts,
  rollbackReceipt,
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
import ReceiptDetailModal from '../blocks/ReceiptDetailModal';
import PriceListBlock from '../blocks/PriceListBlock';
import ArqueoBlock from '../blocks/ArqueoBlock';
import ReportExportBlock from '../blocks/ReportExportBlock';
import ParamsBlock from '../blocks/ParamsBlock';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { OneLine, FormSection } from '../ui/FormLayout';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState('receipts');
  const [receiptSubTab, setReceiptSubTab] = useState('issue'); // 'issue' | 'history'
  const [generatorSubTab, setGeneratorSubTab] = useState('generate'); // 'generate' | 'history'
  
  const [receipts, setReceipts] = useState([]);
  const [prices, setPrices] = useState([]);
  const [courses, setCourses] = useState([]);
  const [cashStatus, setCashStatus] = useState(null);
  const [closureHistory, setClosureHistory] = useState([]);
  
  // Modal de Detalle de Recibo en Histórico
  const [selectedReceiptForModal, setSelectedReceiptForModal] = useState(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  // Modal de Rollback de Recibo
  const [receiptForRollback, setReceiptForRollback] = useState(null);
  const [isRollbackLoading, setIsRollbackLoading] = useState(false);

  // Parámetros en Modal
  const [isParamsModalOpen, setIsParamsModalOpen] = useState(false);
  const [systemParams, setSystemParams] = useState({});

  // Búsqueda e Histórico de Recibos
  const [receiptSearch, setReceiptSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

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
    }
  };

  const handleOpenParamsModal = async () => {
    const pRes = await getSystemParameters().catch(() => null);
    setSystemParams(pRes?.data || pRes || {});
    setIsParamsModalOpen(true);
  };

  const handleConfirmRollback = async () => {
    if (!receiptForRollback) return;
    setIsRollbackLoading(true);
    try {
      await rollbackReceipt(receiptForRollback.id);
      setReceiptForRollback(null);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al ejecutar el rollback del recibo');
    } finally {
      setIsRollbackLoading(false);
    }
  };

  const filteredReceipts = receipts.filter(r => {
    if (!receiptSearch.trim()) return true;
    const term = receiptSearch.toLowerCase();
    const user = `${r.user?.lastName || ''} ${r.user?.firstName || ''} ${r.user?.dni || ''}`.toLowerCase();
    const idStr = String(r.id);
    const receiptNum = String(r.receiptNumber || '').toLowerCase();
    return user.includes(term) || idStr.includes(term) || receiptNum.includes(term);
  });

  const totalPages = Math.ceil(filteredReceipts.length / pageSize) || 1;
  const paginatedReceipts = filteredReceipts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleOpenReceiptDetail = (receipt) => {
    setSelectedReceiptForModal(receipt);
    setIsReceiptModalOpen(true);
  };

  const receiptColumns = [
    { key: 'receiptNumber', label: 'Nº Recibo', render: (r) => <strong style={{ fontFamily: 'monospace' }}>#{r.receiptNumber || r.id}</strong> },
    { key: 'date', label: 'Fecha / Hora', render: (r) => formatDate(r.createdAt || r.issueDate) },
    { key: 'user', label: 'Cliente / Alumno', render: (r) => `${r.user?.lastName || ''}, ${r.user?.firstName || ''} (${r.user?.dni || 'S/D'})` },
    { key: 'paymentMethod', label: 'Medio Pago', render: (r) => <Badge variant="info">{r.paymentMethod}</Badge> },
    { key: 'totalAmount', label: 'Total ($)', align: 'right', render: (r) => <strong style={{ fontFamily: 'monospace', color: '#059669' }}>{formatCurrency(r.totalAmount)}</strong> },
    { 
      key: 'actions', 
      label: 'Acciones', 
      align: 'right', 
      render: (r) => (
        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
          <Button variant="outline" size="sm" onClick={() => handleOpenReceiptDetail(r)}>
            👁 Ver / Imprimir
          </Button>
          <Button variant="danger" size="sm" onClick={() => setReceiptForRollback(r)}>
            🔄 Rollback
          </Button>
        </div>
      ) 
    },
  ];

  const mainTabs = [
    { k: 'receipts', l: '💵 Ventanilla / Cobro' },
    { k: 'arqueo', l: '📊 Arqueo Diario' },
    { k: 'accountStatement', l: '💳 Ctas Ctes' },
    { k: 'generator', l: '⚡ Generar Cuotas' },
    { k: 'prices', l: '🏷 Precios' },
    { k: 'reports', l: '📥 Reportes' },
  ];

  const receiptSubTabs = [
    { k: 'issue', l: '📝 Emitir Recibo' },
    { k: 'history', l: '📜 Histórico de Recibos y Reimpresión' },
  ];

  const generatorSubTabs = [
    { k: 'generate', l: '⚡ Emisión y Generación' },
    { k: 'history', l: '📜 Histórico de Cuotas Emitidas' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <OneLine>
        <div>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Módulo Financiero y Recaudación</h2>
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Cta Cte, Caja, Cuotas, Aranceles e Histórico de Recibos</p>
        </div>
        <Button variant="outline" onClick={handleOpenParamsModal} style={{ marginLeft: 'auto' }}>
          ⚙ Parámetros
        </Button>
      </OneLine>

      <OneLine gap={8}>
        {mainTabs.map((t) => (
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
              cursor: 'pointer',
            }}
          >
            {t.l}
          </button>
        ))}
      </OneLine>

      <div>
        {activeTab === 'receipts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <OneLine gap={8} style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
              {receiptSubTabs.map((st) => (
                <button
                  key={st.k}
                  onClick={() => setReceiptSubTab(st.k)}
                  style={{
                    flex: '0 0 auto',
                    padding: '6px 12px',
                    borderRadius: '999px',
                    border: '1px solid #cbd5e1',
                    background: receiptSubTab === st.k ? '#0f172a' : '#fff',
                    color: receiptSubTab === st.k ? '#38bdf8' : '#334155',
                    fontWeight: 700,
                    fontSize: '11px',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                  }}
                >
                  {st.l}
                </button>
              ))}
            </OneLine>

            {receiptSubTab === 'issue' ? (
              <ReceiptFormBlock onSuccess={() => fetchData()} />
            ) : (
              <FormSection title="Histórico de Comprobantes Emitidos" icon="📜">
                <OneLine style={{ marginBottom: '12px' }}>
                  <Input 
                    placeholder="🔍 Buscar por Nº Recibo, Nombre o DNI del alumno..." 
                    value={receiptSearch}
                    onChange={(e) => { setReceiptSearch(e.target.value); setCurrentPage(1); }}
                  />
                  <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace', flex: '0 0 auto' }}>
                    {filteredReceipts.length} recibos
                  </span>
                </OneLine>

                <Table columns={receiptColumns} data={paginatedReceipts} emptyMessage="No se encontraron recibos emitidos." />

                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', fontSize: '12px' }}>
                    <span style={{ color: '#64748b' }}>Página {currentPage} de {totalPages}</span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>◀ Anterior</Button>
                      <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Siguiente ▶</Button>
                    </div>
                  </div>
                )}
              </FormSection>
            )}
          </div>
        )}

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
        
        {activeTab === 'generator' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <OneLine gap={8} style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
              {generatorSubTabs.map((gst) => (
                <button
                  key={gst.k}
                  onClick={() => setGeneratorSubTab(gst.k)}
                  style={{
                    flex: '0 0 auto',
                    padding: '6px 12px',
                    borderRadius: '999px',
                    border: '1px solid #cbd5e1',
                    background: generatorSubTab === gst.k ? '#0f172a' : '#fff',
                    color: generatorSubTab === gst.k ? '#38bdf8' : '#334155',
                    fontWeight: 700,
                    fontSize: '11px',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                  }}
                >
                  {gst.l}
                </button>
              ))}
            </OneLine>

            {generatorSubTab === 'generate' ? (
              <FeeGeneratorBlock onSuccess={() => fetchData()} />
            ) : (
              <FeeHistoryBlock />
            )}
          </div>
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
      </div>

      {/* Modal Configuración de Parámetros */}
      <Modal isOpen={isParamsModalOpen} onClose={() => setIsParamsModalOpen(false)} title="⚙ Parámetros del Sistema" size="md">
        <ParamsBlock
          initialParams={systemParams}
          onSave={async (updatedParams) => {
            await updateSystemParameters(updatedParams);
            setIsParamsModalOpen(false);
            fetchData();
          }}
        />
      </Modal>

      {/* Modal Detalle / Impresión PDF de Recibo en Histórico */}
      <ReceiptDetailModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        receipt={selectedReceiptForModal}
      />

      {/* Modal Confirmación de Rollback / Anulación de Recibo */}
      <Modal
        isOpen={!!receiptForRollback}
        onClose={() => setReceiptForRollback(null)}
        title="⚠️ Confirmar Anulación y Rollback"
        size="md"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: '1.5' }}>
            ¿Estás seguro de anular el recibo <strong>#{receiptForRollback?.receiptNumber || receiptForRollback?.id}</strong> por un total de <strong>{formatCurrency(receiptForRollback?.totalAmount)}</strong>?
          </p>
          <ul style={{ fontSize: '12px', color: '#64748b', paddingLeft: '20px', margin: 0 }}>
            <li>Se cancelará el crédito en la cuenta corriente del alumno (restaurando su deuda).</li>
            <li>Se ajustará y descontará el dinero de la caja diaria abierta.</li>
          </ul>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '12px' }}>
            <Button variant="outline" onClick={() => setReceiptForRollback(null)} disabled={isRollbackLoading}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleConfirmRollback} disabled={isRollbackLoading}>
              {isRollbackLoading ? '⌛ Anulando...' : 'Sí, Anular y Revertir'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}