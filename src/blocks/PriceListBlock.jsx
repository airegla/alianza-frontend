import React, { useState, useMemo } from 'react';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import PriceItemModal from './PriceItemModal';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportToCSV, printPDFWindow } from '../utils/exporter';

export default function PriceListBlock({ prices = [], courses = [], onSave, onDelete, onBulkImport }) {
  const [search, setSearch] = useState('');
  const [modalState, setModalState] = useState({ isOpen: false, mode: 'CREATE', data: null });

  const filteredPrices = useMemo(() => {
    return prices.filter((p) => {
      const matchType = p.itemType.toLowerCase().includes(search.toLowerCase());
      const matchCourse = p.course?.name.toLowerCase().includes(search.toLowerCase());
      return matchType || matchCourse;
    });
  }, [prices, search]);

  // Manejador para importar CSV
  const handleCSVUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const text = evt.target.result;
      const lines = text.split('\n').filter((l) => l.trim() !== '');
      const headers = lines[0].split(',').map((h) => h.replace(/"/g, '').trim());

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
        alert(`Se importaron/actualizaron ${items.length} aranceles correctamente.`);
      }
    };
    reader.readAsText(file);
  };
const handleDeleteClick = (id, conceptName) => {
  if (window.confirm(`¿Estás seguro de que deseas eliminar el arancel "${conceptName}"?`)) {
    onDelete(id);
  }
};

  const columns = [
  { key: 'itemType', label: 'Categoría', render: (row) => <strong>{row.itemType}</strong> },
  { key: 'course', label: 'Curso Asignado', render: (row) => (row.course ? `${row.course.name} (${row.course.code})` : 'Aplica General') },
  { key: 'amount', label: 'Precio de Lista ($)', render: (row) => <span className="font-mono font-bold text-slate-900">{formatCurrency(row.amount)}</span> },
  { key: 'effectiveDate', label: 'Vigencia', render: (row) => formatDate(row.effectiveDate) },
  {
    key: 'actions',
    label: 'Acciones',
    render: (row) => (
      <div className="flex gap-1">
        <Button size="sm" variant="secondary" onClick={() => setModalState({ isOpen: true, mode: 'VIEW', data: row })}>👁 Ver</Button>
        <Button size="sm" variant="secondary" onClick={() => setModalState({ isOpen: true, mode: 'EDIT', data: row })}>✏️ Editar</Button>
        <Button size="sm" variant="danger" onClick={() => handleDeleteClick(row.id, row.itemType)}>🗑 Borrar</Button>
      </div>
    ),
  },
];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <Input placeholder="🔍 Buscar por arancel o curso..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />

        <div className="flex gap-2 items-center">
          <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-1.5 rounded-lg border text-xs inline-flex items-center gap-1">
            📥 Importar CSV
            <input type="file" accept=".csv" onChange={handleCSVUpload} className="hidden" />
          </label>
          <Button variant="secondary" size="sm" onClick={() => exportToCSV('Lista_Precios_Alianza', ['ID', 'Categoria', 'CursoID', 'Monto'], prices.map((p) => [p.id, p.itemType, p.courseId || '', p.amount]))}>
            📄 Exportar CSV
          </Button>
          <Button variant="primary" size="sm" onClick={() => setModalState({ isOpen: true, mode: 'CREATE', data: null })}>
            + Crear Arancel
          </Button>
        </div>
      </div>

      <Table columns={columns} data={filteredPrices} />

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