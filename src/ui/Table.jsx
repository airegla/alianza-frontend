import React from 'react';

export const Table = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No hay datos disponibles',
}) => {
  return (
    <div className="w-full overflow-x-auto bg-white border border-slate-200 rounded-xl shadow-sm">
      <table className="w-full text-left text-sm border-collapse">
        <thead className="bg-slate-900 text-sky-400 font-semibold uppercase text-[11px] tracking-wider border-b border-slate-800">
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} className="px-4 py-3.5 font-bold">
                {col.label || col.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 text-slate-700">
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-slate-400 font-medium">
                <div className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-sky-500 border-t-transparent rounded-full animate-spin"></span>
                  Cargando información...
                </div>
              </td>
            </tr>
          ) : data && data.length > 0 ? (
            data.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-50/80 transition-colors">
                {columns.map((col, cIdx) => {
                  const key = col.key || col.accessor;
                  return (
                    <td key={cIdx} className="px-4 py-3 align-middle text-xs font-normal">
                      {col.render ? col.render(row) : row[key]}
                    </td>
                  );
                })}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-slate-400 italic text-xs">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;