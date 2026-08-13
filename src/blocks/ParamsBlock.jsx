import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export default function ParamsBlock({ initialParams = {}, onSave }) {
  const [params, setParams] = useState({
    DEFAULT_TEACHER_PERCENTAGE: '70',
    VACATION_TEACHER_PERCENTAGE: '50',
    LATE_PAYMENT_SURCHARGE_PERCENTAGE: '10',
    LATE_PAYMENT_CUTOFF_DAY: '10',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialParams && Object.keys(initialParams).length > 0) {
      setParams({
        DEFAULT_TEACHER_PERCENTAGE: initialParams.DEFAULT_TEACHER_PERCENTAGE || '70',
        VACATION_TEACHER_PERCENTAGE: initialParams.VACATION_TEACHER_PERCENTAGE || '50',
        LATE_PAYMENT_SURCHARGE_PERCENTAGE: initialParams.LATE_PAYMENT_SURCHARGE_PERCENTAGE || '10',
        LATE_PAYMENT_CUTOFF_DAY: initialParams.LATE_PAYMENT_CUTOFF_DAY || '10',
      });
    }
  }, [initialParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSave(params);
      alert('¡Parámetros institucionales actualizados correctamente!');
    } catch (err) {
      alert('Error al guardar los parámetros');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="finance-card space-y-4 max-w-4xl">
      <div className="border-b border-slate-200 pb-3">
        <h3 className="finance-card-title">Configuración de Parámetros Institucionales</h3>
        <p className="finance-card-subtitle">
          Ajustá las reglas globales de porcentajes docentes, recargos por mora y fechas de vencimiento.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="params-grid">
          {/* Tarjeta 1: Liquidación Docente */}
          <div className="form-section-card">
            <h4 className="form-section-header">👨‍🏫 Liquidación de Haberes Docentes</h4>
            <div className="space-y-3">
              <div>
                <Input
                  label="% Honorarios Cursada Regular"
                  type="number"
                  min="0"
                  max="100"
                  value={params.DEFAULT_TEACHER_PERCENTAGE}
                  onChange={(e) => setParams({ ...params, DEFAULT_TEACHER_PERCENTAGE: e.target.value })}
                  required
                />
                <span className="text-[11px] text-slate-500">Porcentaje sobre cobranza efectiva asignado al docente.</span>
              </div>

              <div>
                <Input
                  label="% Honorarios Periodo Receso / Vacaciones"
                  type="number"
                  min="0"
                  max="100"
                  value={params.VACATION_TEACHER_PERCENTAGE}
                  onChange={(e) => setParams({ ...params, VACATION_TEACHER_PERCENTAGE: e.target.value })}
                  required
                />
                <span className="text-[11px] text-slate-500">Porcentaje aplicado en liquidaciones de receso estival/invernal.</span>
              </div>
            </div>
          </div>

          {/* Tarjeta 2: Vencimientos y Mora */}
          <div className="form-section-card">
            <h4 className="form-section-header">⏱️ Cobranzas, Vencimientos y Recargos</h4>
            <div className="space-y-3">
              <div>
                <Input
                  label="Día de Corte para Pago a Término"
                  type="number"
                  min="1"
                  max="31"
                  value={params.LATE_PAYMENT_CUTOFF_DAY}
                  onChange={(e) => setParams({ ...params, LATE_PAYMENT_CUTOFF_DAY: e.target.value })}
                  required
                />
                <span className="text-[11px] text-slate-500">Día del mes límite para cobrar cuotas sin recargo (Ej: Día 10).</span>
              </div>

              <div>
                <Input
                  label="% Recargo por Mora / Fuera de Término"
                  type="number"
                  min="0"
                  max="100"
                  value={params.LATE_PAYMENT_SURCHARGE_PERCENTAGE}
                  onChange={(e) => setParams({ ...params, LATE_PAYMENT_SURCHARGE_PERCENTAGE: e.target.value })}
                  required
                />
                <span className="text-[11px] text-slate-500">Recargo que se suma automáticamente al superar la fecha de corte.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-200">
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Guardando...' : '💾 Guardar Parámetros'}
          </Button>
        </div>
      </form>
    </div>
  );
}