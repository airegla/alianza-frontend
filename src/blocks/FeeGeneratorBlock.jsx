import React, { useState, useEffect } from 'react';
import { getUsers } from '../api/userApi';
import { getCourses } from '../api/academicApi';
import { generateMonthlyFees, getPrices } from '../api/financeApi';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export default function FeeGeneratorBlock({ onSuccess }) {
  const [feeType, setFeeType] = useState('COURSE_FEE'); // 'COURSE_FEE' | 'MEMBERSHIP_FEE'
  const [mode, setMode] = useState('MASSIVE'); // 'MASSIVE' | 'INDIVIDUAL'

  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');

  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [prices, setPrices] = useState([]);

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [uRes, cRes, pRes] = await Promise.all([
        getUsers({ limit: 200 }),
        getCourses(),
        getPrices(),
      ]);

      const userList = Array.isArray(uRes?.data) ? uRes.data : Array.isArray(uRes) ? uRes : [];
      setUsers(userList);
      if (userList.length > 0) setSelectedStudentId(String(userList[0].id));

      const courseList = Array.isArray(cRes) ? cRes : cRes?.data || [];
      setCourses(courseList);

      const priceList = Array.isArray(pRes?.data) ? pRes.data : Array.isArray(pRes) ? pRes : [];
      setPrices(priceList);
    } catch (err) {
      console.error('Error al cargar datos para generación de cuotas:', err);
    }
  };

  // Sugerir monto de lista al cambiar de curso o tipo de cuota
  useEffect(() => {
    if (feeType === 'COURSE_FEE' && selectedCourseId) {
      const foundPrice = prices.find((p) => p.courseId === Number(selectedCourseId));
      if (foundPrice) setAmount(String(foundPrice.amount));
    } else if (feeType === 'MEMBERSHIP_FEE') {
      const foundMemberPrice = prices.find((p) => p.itemType?.toLowerCase().includes('socio'));
      if (foundMemberPrice) setAmount(String(foundMemberPrice.amount));
    }
  }, [feeType, selectedCourseId, prices]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return alert('Por favor ingresá un monto válido mayor a 0.');

    setLoading(true);
    try {
      const payload = {
        feeType,
        month: Number(month),
        year: Number(year),
        amount: Number(amount),
        dueDate: dueDate || null,
        studentId: mode === 'INDIVIDUAL' ? Number(selectedStudentId) : null,
        courseId: feeType === 'COURSE_FEE' && selectedCourseId ? Number(selectedCourseId) : null,
      };

      const res = await generateMonthlyFees(payload);
      alert(res.message || 'Cuotas generadas correctamente.');
      if (onSuccess) onSuccess();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al generar cuotas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="finance-card space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h3 className="finance-card-title">Emisión y Generación de Cuotas</h3>
        <p className="finance-card-subtitle">
          Generá débitos en las Cuentas Corrientes para cuotas mensuales de cursos o cuotas societarias.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Selección Tipo de Cuota y Alcance */}
        <div className="form-section-card">
          <h4 className="form-section-header">⚙️ Modalidad de Generación</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tipo de Cuota</label>
              <select
                value={feeType}
                onChange={(e) => setFeeType(e.target.value)}
                className="filter-select w-full font-bold"
              >
                <option value="COURSE_FEE">📚 Cuota Mensual de Cursada</option>
                <option value="MEMBERSHIP_FEE">🏛️ Cuota Societaria (Socios)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Alcance de Emisión</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="filter-select w-full font-bold"
              >
                <option value="MASSIVE">⚡ Emisión Masiva (Toda la Nómina / Curso)</option>
                <option value="INDIVIDUAL">👤 Emisión Individual (Un Alumno Específico)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Selección de Filtros Específicos */}
        <div className="form-section-card">
          <h4 className="form-section-header">🎯 Destinatarios</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {mode === 'INDIVIDUAL' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Seleccionar Alumno / Socio</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="filter-select w-full"
                  required
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.lastName}, {u.firstName} (DNI: {u.dni || 'S/D'})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {feeType === 'COURSE_FEE' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Filtrar por Curso (Opcional - Vacío para todos)
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="filter-select w-full"
                >
                  <option value="">-- Todos los Cursos Activos --</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} - {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Importes y Período */}
        <div className="form-section-card">
          <h4 className="form-section-header">📅 Período y Vencimiento</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Mes</label>
              <select value={month} onChange={(e) => setMonth(e.target.value)} className="filter-select w-full">
                {[...Array(12)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {String(i + 1).padStart(2, '0')} -{' '}
                    {new Date(2026, i, 1).toLocaleString('es-ES', { month: 'long' }).toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Año</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="filter-input w-full font-mono font-bold"
                required
              />
            </div>

            <Input
              label="Monto de la Cuota ($)"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha Límite Vencimiento</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="filter-input w-full"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Generando...' : '🚀 Emitir y Cargar en Cta Cte'}
          </Button>
        </div>
      </form>
    </div>
  );
}