/**
 * Nombre: Table.jsx
 * Ruta relativa: frontend/src/ui/Table.jsx
 * Descripción: Componente de Tabla unificado con soporte para celdas personalizadas,
 *              estados de carga y clicks en filas.
 */

import React from 'react';

export function Table({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No hay registros para mostrar.',
  onRowClick,
  rowKey = 'id',
  className = '',
  style = {},
}) {
  const getAlign = (align) => {
    if (align === 'center') return { textAlign: 'center' };
    if (align === 'right') return { textAlign: 'right' };
    return { textAlign: 'left' };
  };

  return (
    <div className={`ui-table-wrapper ${className}`} style={style}>
      <table className="ui-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} style={getAlign(col.align)}>
                {col.label || col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="ui-table-loading">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <span className="ui-table-spinner" />
                  Cargando...
                </span>
              </td>
            </tr>
          ) : data && data.length > 0 ? (
            data.map((row, rIdx) => {
              const keyValue = row[rowKey] !== undefined ? row[rowKey] : rIdx;
              return (
                <tr
                  key={keyValue}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={onRowClick ? 'ui-table-row-clickable' : ''}
                >
                  {columns.map((col, cIdx) => {
                    const key = col.key || col.accessor;
                    return (
                      <td key={cIdx} style={getAlign(col.align)}>
                        {col.render ? col.render(row, rIdx) : row[key]}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={columns.length} className="ui-table-empty">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
