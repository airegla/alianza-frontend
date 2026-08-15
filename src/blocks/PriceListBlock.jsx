/**
 * Nombre: PriceListBlock.jsx
 * Ruta relativa: frontend/src/blocks/PriceListBlock.jsx
 * Descripción: Tarifario de la institución con tabla traducida, búsqueda enriquecida e importación/exportación CSV.
 */

import React, { useState, useMemo } from 'react';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { OneLine, FormSection } from '../ui/FormLayout';
import PriceItemModal, { ITEM_TYPE_MAP } from './PriceItemModal';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportToCSV } from '../utils/exporter';

export default function PriceListBlock({ prices = [], courses = [], onSave, onDelete, onBulkImport }) {
  const [search, setSearch] = useState('');
  const [modalState, setModalState] = useState({ isOpen: false, mode: 'CREATE', data: null });

  const filteredPrices = useMemo(() => prices.filter((p) => {
    const translatedLabel = ITEM_TYPE_MAP[p.itemType] || p.itemType || '';
    const matchType = p.itemType.toLowerCase().includes(search.toLowerCase()) || translatedLabel.toLowerCase().includes(search.toLowerCase());
    const matchCourse = p.course?.name?.toLowerCase().includes(search.toLowerCase()) || p.course?.code?.toLowerCase().includes(search.toLowerCase());
    return matchType || matchCourse;
  }), [prices, search]);

  const handleCSVUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      const text = evt.target.result;
      const lines = text.split('\n').filter((l) => l.trim() !== '');
      const items = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.replace(/"/g, '').trim());
        if (cols.length >= 4) {
          items.push({
            id: cols[0] || null,
            itemType: cols[1],
            courseId: cols[2] || null,
            amount: parseFloat(cols[3] || 0),
          });
        }
      }
      if (items.length > 0) {
        await onBulkImport(items);
        alert(`Importados ${items.length} registros`);
      }
    };
    reader.readAsText(file);
  };

  const handleDeleteClick = (id, rawType) => {
    const conceptName = ITEM_TYPE_MAP[rawType] || rawType;
    if (window.confirm(`¿Eliminar arancel "${conceptName}"?`)) onDelete(id);
  };

  const columns = [
    {
      key: 'itemType',
      label: 'Categoría / Arancel',
      render: (row) => (
        <Badge variant="info" showDot>
          {ITEM_TYPE_MAP[row.itemType] || row.itemType}
        </Badge>
      ),
    },
    {
      key: 'course',
      label: 'Curso Específico',
      render: (row) => (row.course ? `${row.course.name} (${row.course.code})` : 'General / Todos'),
    },
    {
      key: 'amount',
      label: 'Precio ($)',
      align: 'right',
      render: (row) => <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{formatCurrency(row.amount)}</span>,
    },
    {
      key: 'effectiveDate',
      label: 'Vigencia',
      render: (row) => <span style={{ fontFamily: 'monospace' }}>{formatDate(row.effectiveDate)}</span>,
    },
    {
      key: 'actions',
      label: 'Acciones',
      align: 'right',
      render: (row) => (
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <Button size="sm" variant="outline" onClick={() => setModalState({ isOpen: true, mode: 'VIEW', data: row })}>👁</Button>
          <Button size="sm" variant="outline" onClick={() => setModalState({ isOpen: true, mode: 'EDIT', data: row })}>✏</Button>
          <Button size="sm" variant="danger" onClick={() => handleDeleteClick(row.id, row.itemType)}>🗑</Button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <FormSection title="Lista de Precios" icon="🏷">
        <OneLine>
          <Input placeholder="🔍 Buscar por arancel o curso..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
            <label style={{ cursor: 'pointer' }}>
              <Button variant="outline" size="sm" as="span" style={{ pointerEvents: 'none' }}>📥 Importar CSV</Button>
              <input type="file" accept=".csv" onChange={handleCSVUpload} style={{ display: 'none' }} />
            </label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportToCSV('Lista_Precios_Alianza', ['ID', 'Categoria', 'CursoID', 'Monto'], prices.map((p) => [p.id, ITEM_TYPE_MAP[p.itemType] || p.itemType, p.courseId || '', p.amount]))}
            >
              📄 Exportar CSV
            </Button>
            <Button variant="primary" size="sm" onClick={() => setModalState({ isOpen: true, mode: 'CREATE', data: null })}>➕ Crear Arancel</Button>
          </div>
        </OneLine>
        <div style={{ marginTop: '12px' }}>
          <Table columns={columns} data={filteredPrices} />
        </div>
      </FormSection>
      <PriceItemModal
        isOpen={modalState.isOpen}
        onClose={() => setModalState({ ...modalState, isOpen: false })}
        mode={modalState.mode}
        initialData={modalState.data}
        courses={courses}
        onSubmit={async (formData) => {
          await onSave(formData, modalState.mode, modalState.data?.id);
          setModalState({ ...modalState, isOpen: false });
        }}
      />
    </div>
  );
}