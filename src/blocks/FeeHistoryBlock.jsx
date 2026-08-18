/**
 * Nombre: FeeHistoryBlock.jsx
 * Ruta relativa: frontend/src/blocks/FeeHistoryBlock.jsx
 * Descripción: Histórico de cuotas y débitos generados en Cta Cte conectado a la API oficial.
 */

import React, { useState, useEffect } from 'react';
import { getAccountMovements, deleteAccountMovement } from '../api/financeApi';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { OneLine, FormSection } from '../ui/FormLayout';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function FeeHistoryBlock() {
  const [debitsList, setDebitsList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGeneratedFees();
  }, []);

  const fetchGeneratedFees = async () => {
    setLoading(true);
    try {
      const res = await getAccountMovements().catch(() => []);
      const data = res?.data || res || [];
      const onlyDebits = Array.isArray(data) ? data.filter(m => m.type === 'DEBIT') : [];
      setDebitsList(onlyDebits);
    } catch {
      setDebitsList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelFee = async (id) => {
    if (window.confirm('¿Estás seguro de anular/eliminar este débito de la cuenta corriente?')) {
      try {
        await deleteAccountMovement(id);
        fetchGeneratedFees();
      } catch (err) {
        alert(err.response?.data?.message || 'Error al anular la cuota');
      }
    }
  };

  const filteredDebits = debitsList.filter(d => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const concept = (d.concept || '').toLowerCase();
    const user = `${d.user?.lastName || ''} ${d.user?.firstName || ''} ${d.user?.dni || ''}`.toLowerCase();
    return concept.includes(term) || user.includes(term);
  });

  const totalPages = Math.ceil(filteredDebits.length / pageSize) || 1;
  const paginatedDebits = filteredDebits.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const columns = [
    { key: 'id', label: 'ID', render: (d) => <span style={{ fontFamily: 'monospace', color: '#64748b' }}>#{d.id}</span> },
    { key: 'date', label: 'Fecha Emisión', render: (d) => formatDate(d.createdAt) },
    { key: 'user', label: 'Alumno / Socio', render: (d) => d.user ? `${d.user.lastName}, ${d.user.firstName} (DNI: ${d.user.dni || 'S/D'})` : 'Usuario General' },
    { key: 'concept', label: 'Concepto / Período', render: (d) => <strong style={{ color: '#0f172a' }}>{d.concept}</strong> },
    { key: 'amount', label: 'Monto ($)', align: 'right', render: (d) => <strong style={{ fontFamily: 'monospace', color: '#e11d48' }}>{formatCurrency(d.amount)}</strong> },
    { 
      key: 'actions', 
      label: 'Acciones', 
      align: 'right', 
      render: (d) => (
        <Button variant="danger" size="sm" onClick={() => handleCancelFee(d.id)}>
          🗑 Anular / Eliminar
        </Button>
      ) 
    },
  ];

  return (
    <FormSection title="Histórico de Cuotas y Débitos Generados" icon="📜">
      <OneLine style={{ marginBottom: '12px' }}>
        <Input 
          placeholder="🔍 Buscar por concepto, alumno o DNI..." 
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
        />
        <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace', flex: '0 0 auto' }}>
          {filteredDebits.length} débitos
        </span>
      </OneLine>

      <Table columns={columns} data={paginatedDebits} emptyMessage="No se encontraron cuotas o débitos emitidos." />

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
  );
}