import client from './client';

// Descarga o abre el comprobante PDF en un blob
export const downloadReceiptPdf = async (receiptId) => {
  const response = await client.get(`/finance/receipts/${receiptId}/pdf`, {
    responseType: 'blob'
  });
  const file = new Blob([response.data], { type: 'application/pdf' });
  const fileURL = URL.createObjectURL(file);
  window.open(fileURL, '_blank');
};

// Descarga directa del archivo CSV de reportes
export const downloadReportCsv = async (params) => {
  const response = await client.get('/finance/reports/export', {
    params,
    responseType: 'blob'
  });
  const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `reporte-${params.reportType || 'export'}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};