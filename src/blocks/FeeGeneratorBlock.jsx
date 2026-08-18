/**
 * Nombre: FeeGeneratorBlock.jsx
 * Ruta relativa: frontend/src/blocks/FeeGeneratorBlock.jsx
 * Descripción: Emisión masiva/individual de cuotas mensuales y matrículas de inscripción.
 */

import React, { useState } from 'react';
import { generateMonthlyFees } from '../api/financeApi';

export default function FeeGeneratorBlock({ onGenerated }) {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const [feeType, setFeeType] = useState('COURSE_FEE'); // 'COURSE_FEE', 'MEMBERSHIP_FEE', 'ENROLLMENT_FEE', 'ALL'
  const [mode, setMode] = useState('MASSIVE');
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await generateMonthlyFees({
        feeType,
        mode,
        month: Number(month),
        year: Number(year),
        amount: amount ? Number(amount) : null,
      });

      alert(res.message || 'Proceso de generación completado correctamente.');
      if (onGenerated) onGenerated();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al generar los cargos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', maxWidth: '600px' }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#0f172a' }}>⚙️ Generador de Cuotas y Matrículas</h3>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Tipo de Emisión */}
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#475569', marginBottom: '4px' }}>
            Tipo de Cargo a Emitir:
          </label>
          <select
            value={feeType}
            onChange={(e) => setFeeType(e.target.value)}
            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="COURSE_FEE">Cuotas Mensuales de Cursada</option>
            <option value="ENROLLMENT_FEE">🎓 Matrícula de Inscripción (Todos los Alumnos Activos)</option>
            <option value="MEMBERSHIP_FEE">Cuotas Societarias (Socios)</option>
            <option value="ALL">Todas (Cursada + Cuota Social)</option>
          </select>
        </div>

        {/* Período */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#475569', marginBottom: '4px' }}>Mes:</label>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} - {new Date(0, i).toLocaleString('es-AR', { month: 'long' })}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#475569', marginBottom: '4px' }}>Año:</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
        </div>

        {/* Monto Personalizado / Opcional */}
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#475569', marginBottom: '4px' }}>
            Monto Fijo Opcional ($):
          </label>
          <input
            type="number"
            placeholder="Dejar en blanco para usar la Lista de Precios"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        {/* Botón de Ejecución */}
        <button
          type="submit"
          disabled={loading}
          style={{
            background: feeType === 'ENROLLMENT_FEE' ? '#0284c7' : '#0f172a',
            color: '#fff',
            padding: '10px',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer',
            marginTop: '8px',
          }}
        >
          {loading ? '⏳ Procesando emisión...' : feeType === 'ENROLLMENT_FEE' ? '🎓 Emitir Matrícula Masiva' : '🚀 Generar Cuotas'}
        </button>
      </form>
    </div>
  );
}