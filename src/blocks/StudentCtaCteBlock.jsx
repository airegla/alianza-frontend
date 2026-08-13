import React from 'react';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function StudentCtaCteBlock({ ctaCteData, receipts, loading }) {
  const { summary, transactions } = ctaCteData || {
    summary: { currentBalance: 0, isUpToDate: true },
    transactions: []
  };

  const transactionColumns = [
    {
      key: 'createdAt',
      label: 'Fecha',
      render: (row) => formatDate(row.createdAt)
    },
    { key: 'concept', label: 'Concepto' },
    {
      key: 'type',
      label: 'Tipo',
      render: (row) => (
        <Badge variant={row.type === 'DEBIT' ? 'warning' : 'success'}>
          {row.type === 'DEBIT' ? 'Cargo / Cuota' : 'Pago Registrado'}
        </Badge>
      )
    },
    {
      key: 'amount',
      label: 'Monto',
      render: (row) => (
        <span className={row.type === 'DEBIT' ? 'text-danger' : 'text-success'}>
          {row.type === 'DEBIT' ? '-' : '+'}{formatCurrency(row.amount)}
        </span>
      )
    }
  ];

  const receiptColumns = [
    { key: 'receiptNumber', label: 'Nº Recibo' },
    {
      key: 'issueDate',
      label: 'Fecha de Emisión',
      render: (row) => formatDate(row.issueDate)
    },
    {
      key: 'totalAmount',
      label: 'Total Pagado',
      render: (row) => formatCurrency(row.totalAmount)
    },
    {
      key: 'paymentMethod',
      label: 'Forma de Pago',
      render: (row) => <Badge variant="info">{row.paymentMethod}</Badge>
    }
  ];

  return (
    <div className="student-cta-cte-block">
      <div className="summary-cards-grid">
        <div className={`summary-card ${summary.isUpToDate ? 'status-ok' : 'status-pending'}`}>
          <span className="card-title">Estado de Cuenta</span>
          <h3>{summary.isUpToDate ? 'Al Día' : 'Saldo Pendiente'}</h3>
        </div>

        <div className="summary-card">
          <span className="card-title">Saldo Actual</span>
          <h3 className={summary.currentBalance > 0 ? 'text-danger' : 'text-success'}>
            {formatCurrency(summary.currentBalance)}
          </h3>
        </div>
      </div>

      <div className="section-block">
        <h3>Historial de Movimientos</h3>
        <Table columns={transactionColumns} data={transactions} loading={loading} />
      </div>

      <div className="section-block">
        <h3>Mis Recibos Emitidos</h3>
        <Table columns={receiptColumns} data={receipts} loading={loading} />
      </div>
    </div>
  );
}