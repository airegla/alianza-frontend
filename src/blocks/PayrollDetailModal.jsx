import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { formatCurrency } from '../utils/formatters';

export default function PayrollDetailModal({ isOpen, onClose, payroll }) {
  if (!payroll) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Recibo de Liquidación - ${String(payroll.periodMonth).padStart(2, '0')}/${payroll.periodYear}`}
    >
      <div className="printable-payroll-receipt flex flex-col gap-4 text-slate-800">
        {/* Encabezado Institucional */}
        <div className="bg-slate-900 text-white p-4 rounded-lg space-y-3">
          <div className="flex justify-between items-start border-b border-slate-800 pb-2">
            <div>
              <h4 className="font-bold text-sky-400 text-base">Alianza Francesa Reconquista</h4>
              <p className="text-xs text-slate-300">Liquidación Oficial de Honorarios Docentes</p>
            </div>
            <Badge variant={payroll.status === 'APPROVED' ? 'success' : 'warning'}>
              {payroll.status === 'APPROVED' ? 'APROBADO / OFICIAL' : 'BORRADOR'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-slate-400">Docente:</span>{' '}
              <strong>
                {payroll.teacher?.lastName}, {payroll.teacher?.firstName}
              </strong>
            </div>
            <div>
              <span className="text-slate-400">DNI:</span> <strong>{payroll.teacher?.dni || '-'}</strong>
            </div>
            <div>
              <span className="text-slate-400">Período Liquidado:</span>{' '}
              <strong>
                {String(payroll.periodMonth).padStart(2, '0')}/{payroll.periodYear}
              </strong>
            </div>
            <div>
              <span className="text-slate-400">Modalidad:</span>{' '}
              <strong>{payroll.type === 'REGULAR' ? 'Ordinaria (Cobranza Efectiva)' : 'Receso (Carga Horaria)'}</strong>
            </div>
          </div>
        </div>

        {/* Tabla Desglose de Conceptos */}
        <div className="border border-slate-200 rounded-lg p-3 space-y-2 text-xs bg-slate-50">
          <h5 className="font-bold text-slate-900 border-b pb-1 text-xs uppercase tracking-wider">
            Desglose de Conceptos Liquidados
          </h5>

          {payroll.details && payroll.details.length > 0 ? (
            <div className="divide-y divide-slate-200">
              {payroll.details.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-2">
                  <div className="flex flex-col pr-2">
                    <span className="font-semibold text-slate-800">{item.concept}</span>
                    {item.collectedAmount != null && (
                      <span className="text-[11px] text-slate-500">
                        Base Cobrada: {formatCurrency(item.collectedAmount)} | Comisión: {item.percentage}%
                      </span>
                    )}
                    {item.hours != null && (
                      <span className="text-[11px] text-slate-500">
                        Horas: {item.hours} hs {item.rate != null ? `| Valor Hora: ${formatCurrency(item.rate)}` : ''}
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-mono font-bold text-sm text-right ${
                      Number(item.subtotal) < 0 ? 'text-rose-600' : 'text-slate-900'
                    }`}
                  >
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-slate-400 py-3 text-center italic">Sin conceptos registrados</div>
          )}

          {/* Resumen Total */}
          <div className="flex justify-between items-center text-slate-900 font-bold text-sm pt-3 border-t-2 border-slate-300">
            <span>TOTAL NETO LIQUIDADO:</span>
            <span className="text-emerald-700 font-mono text-lg">{formatCurrency(payroll.netAmount)}</span>
          </div>
        </div>

        {/* Pie y Acciones */}
        <div className="flex justify-between items-center pt-2 border-t border-slate-200 no-print">
          <span className="text-[11px] text-slate-500">Comprobante generado por Sistema de Gestión Institucional</span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cerrar
            </Button>
            <Button variant="primary" onClick={handlePrint}>
              🖨️ Imprimir Recibo
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}