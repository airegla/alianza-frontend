import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { formatCurrency } from '../utils/formatters';

export default function WorkHoursSummaryModal({ isOpen, onClose, workedHours }) {
  if (!isOpen || !workedHours) return null;

  const isEffective = workedHours.rateSource === 'EFFECTIVE';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Resumen de Carga Horaria — ${workedHours.teacher ? `${workedHours.teacher.lastName}, ${workedHours.teacher.firstName}` : 'Docente'}`}
    >
      <div className="space-y-4 text-slate-800">
        <div className="bg-slate-900 text-white p-4 rounded-lg space-y-2">
          <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wide block">
            Cómputo Total del Período ({workedHours.period})
          </span>
          <div className="flex justify-between items-baseline">
            <span className="text-xs text-slate-300">Horas Neto Liquidadas:</span>
            <span className="text-2xl font-mono font-bold text-sky-400">{workedHours.netHours || 0} hs</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-xs text-slate-300">Valor Hora Aplicado:</span>
            <span className="text-sm font-mono font-bold text-sky-300">
              {formatCurrency(workedHours.hourlyRate || 0)}/hs ({isEffective ? 'Liquidado' : 'Proyectado'})
            </span>
          </div>
          <div className="flex justify-between items-baseline pt-2 border-t border-slate-800">
            <span className="text-xs text-slate-300">
              {isEffective ? 'Monto Neto Real:' : 'Estimación Sueldo Total:'}
            </span>
            <span className="text-xl font-mono font-bold text-emerald-400">
              {formatCurrency(workedHours.estimatedTotalAmount || 0)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-sky-50 border border-sky-200 rounded-lg">
            <span className="font-bold text-sky-900 block mb-1">Dictado Titular</span>
            <div className="text-xl font-mono font-bold text-sky-700">{workedHours.totalRegularHours || 0} hs</div>
            <span className="text-[10px] text-slate-500 mt-1 block">Clases del calendario del mes</span>
          </div>

          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
            <span className="font-bold text-emerald-900 block mb-1">Suplencias Tomadas</span>
            <div className="text-xl font-mono font-bold text-emerald-700">+{workedHours.totalTakenHours || 0} hs</div>
            <span className="text-[10px] text-slate-500 mt-1 block">Reemplazos a favor</span>
          </div>

          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
            <span className="font-bold text-rose-900 block mb-1">Suplencias Cedidas</span>
            <div className="text-xl font-mono font-bold text-rose-600">-{workedHours.totalGivenHours || 0} hs</div>
            <span className="text-[10px] text-slate-500 mt-1 block">Descuentos por reemplazo</span>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-200">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </Modal>
  );
}