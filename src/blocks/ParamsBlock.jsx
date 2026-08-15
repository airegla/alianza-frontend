/**
 * Nombre: ParamsBlock.jsx
 * Ruta relativa: frontend/src/blocks/ParamsBlock.jsx
 * Descripción: Parámetros institucionales con layout 2 columnas forzado y secciones.
 */

import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TwoCol, FormSection } from '../ui/FormLayout';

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
    e.preventDefault(); setSubmitting(true);
    try { await onSave(params); alert('¡Parámetros actualizados!'); } catch { alert('Error al guardar'); } finally { setSubmitting(false); }
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'14px', maxWidth:'900px' }}>
      <FormSection title="Configuración de Parámetros Institucionales" icon="⚙" variant="muted">
        <p style={{ fontSize:'12px', color:'#64748b', margin:0 }}>Ajustá reglas globales de porcentajes docentes, recargos por mora y fechas de vencimiento.</p>
      </FormSection>

      <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
        <TwoCol gap={14}>
          <FormSection title="Liquidación Haberes Docentes" icon="👨‍🏫">
            <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
              <div>
                <Input label="% Honorarios Cursada Regular" type="number" min="0" max="100" value={params.DEFAULT_TEACHER_PERCENTAGE} onChange={(e)=>setParams({...params, DEFAULT_TEACHER_PERCENTAGE:e.target.value})} required />
                <span style={{ fontSize:'11px', color:'#64748b', marginTop:'4px', display:'block' }}>% sobre cobranza efectiva asignado al docente.</span>
              </div>
              <div>
                <Input label="% Honorarios Receso / Vacaciones" type="number" min="0" max="100" value={params.VACATION_TEACHER_PERCENTAGE} onChange={(e)=>setParams({...params, VACATION_TEACHER_PERCENTAGE:e.target.value})} required />
                <span style={{ fontSize:'11px', color:'#64748b', marginTop:'4px', display:'block' }}>% aplicado en receso estival/invernal.</span>
              </div>
            </div>
          </FormSection>

          <FormSection title="Vencimientos y Recargos" icon="⏱">
            <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
              <div>
                <Input label="Día de Corte Pago a Término" type="number" min="1" max="31" value={params.LATE_PAYMENT_CUTOFF_DAY} onChange={(e)=>setParams({...params, LATE_PAYMENT_CUTOFF_DAY:e.target.value})} required />
                <span style={{ fontSize:'11px', color:'#64748b', marginTop:'4px', display:'block' }}>Día límite sin recargo (Ej: Día 10).</span>
              </div>
              <div>
                <Input label="% Recargo por Mora" type="number" min="0" max="100" value={params.LATE_PAYMENT_SURCHARGE_PERCENTAGE} onChange={(e)=>setParams({...params, LATE_PAYMENT_SURCHARGE_PERCENTAGE:e.target.value})} required />
                <span style={{ fontSize:'11px', color:'#64748b', marginTop:'4px', display:'block' }}>Recargo automático al superar fecha de corte.</span>
              </div>
            </div>
          </FormSection>
        </TwoCol>

        <div style={{ display:'flex', justifyContent:'flex-end', borderTop:'1px solid #e2e8f0', paddingTop:'12px' }}>
          <Button type="submit" variant="primary" isLoading={submitting}>💾 Guardar Parámetros</Button>
        </div>
      </form>
    </div>
  );
}
