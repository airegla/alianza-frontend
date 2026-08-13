// Exportación cliente en CSV y PDF dinámico
export const exportToCSV = (filename, headers, rows) => {
  let csvContent = 'data:text/csv;charset=utf-8,';
  csvContent += headers.join(',') + '\n';

  rows.forEach((row) => {
    const rowStr = row.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(',');
    csvContent += rowStr + '\n';
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const printPDFWindow = (title, htmlContent) => {
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: sans-serif; padding: 20px; color: #0f172a; }
          h1 { font-size: 18px; color: #0284c7; margin-bottom: 4px; }
          .subtitle { font-size: 12px; color: #64748b; margin-bottom: 16px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 12px; }
          th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
          th { background-color: #0f172a; color: #38bdf8; }
          tr:nth-child(even) { background-color: #f8fafc; }
          .badge { padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 10px; }
          .present { background: #dcfce7; color: #15803d; }
          .absent { background: #fee2e2; color: #b91c1c; }
          .justified { background: #fef3c7; color: #b45309; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <div class="subtitle">Alianza Francesa Reconquista - Comprobante de Registro</div>
        ${htmlContent}
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};