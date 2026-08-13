import React, { useState, useEffect, useMemo } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export default function AttendanceModal({
  isOpen,
  onClose,
  mode = 'VIEW',
  date,
  commissionName,
  initialStudents = [],
  onSave
}) {
  const [students, setStudents] = useState([]);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    setStudents(initialStudents || []);
    setSearchTerm('');
    setCurrentPage(1);
  }, [initialStudents, isOpen]);

  // 1. Buscador en el modal
  const filteredStudents = useMemo(() => {
    if (!searchTerm.trim()) return students;
    const term = searchTerm.toLowerCase();
    return students.filter((st) => {
      const fullName = `${st.student?.lastName || ''} ${st.student?.firstName || ''}`.toLowerCase();
      const dni = (st.student?.dni || '').toLowerCase();
      return fullName.includes(term) || dni.includes(term);
    });
  }, [students, searchTerm]);

  // 2. Paginador en el modal
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage) || 1;
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredStudents.slice(start, start + itemsPerPage);
  }, [filteredStudents, currentPage, itemsPerPage]);

  const handleStatusChange = (studentId, status) => {
    if (mode === 'VIEW') return;
    setStudents((prev) =>
      prev.map((item) =>
        item.student.id === studentId
          ? { ...item, attendance: { ...item.attendance, status } }
          : item
      )
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (onSave) {
        await onSave(date, students);
      }
      onClose();
    } catch (err) {
      alert('Error al guardar los cambios en la asistencia.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${mode === 'VIEW' ? 'Consulta' : 'Edición'} de Asistencia - ${date}`}
    >
      <div className="space-y-4">
        {/* Cabecera Informativa */}
        <div className="bg-slate-900 text-sky-400 p-3 rounded-lg text-xs font-bold flex justify-between items-center">
          <span>📍 Comisión: {commissionName}</span>
          <span>📅 Fecha: {date}</span>
        </div>

        {/* Buscador dentro del Modal */}
        <div className="flex gap-2 items-center">
          <input
            type="text"
            className="filter-input w-full text-xs"
            placeholder="🔍 Buscar alumno por nombre, apellido o DNI..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Tabla Detallada */}
        <div className="max-h-80 overflow-y-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-700 font-semibold sticky top-0">
              <tr>
                <th className="p-2.5 border-b">DNI</th>
                <th className="p-2.5 border-b">Alumno</th>
                <th className="p-2.5 border-b text-center">Estado</th>
              </tr>
            </thead>
            <tbody>
              {paginatedStudents.length > 0 ? (
                paginatedStudents.map((st) => (
                  <tr key={st.student.id} className="border-b hover:bg-slate-50">
                    <td className="p-2.5 font-mono">{st.student.dni}</td>
                    <td className="p-2.5 font-medium text-slate-800">
                      {st.student.lastName}, {st.student.firstName}
                    </td>
                    <td className="p-2.5 text-center">
                      {mode === 'VIEW' ? (
                        <span
                          className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                            st.attendance?.status === 'PRESENT'
                              ? 'bg-emerald-100 text-emerald-800'
                              : st.attendance?.status === 'ABSENT'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {st.attendance?.status === 'PRESENT'
                            ? 'Presente'
                            : st.attendance?.status === 'ABSENT'
                            ? 'Ausente'
                            : 'Justificado'}
                        </span>
                      ) : (
                        <div className="attendance-actions-cell">
                          <button
                            type="button"
                            className={`att-btn ${
                              st.attendance?.status === 'PRESENT' ? 'active-present' : ''
                            }`}
                            onClick={() => handleStatusChange(st.student.id, 'PRESENT')}
                          >
                            Presente
                          </button>
                          <button
                            type="button"
                            className={`att-btn ${
                              st.attendance?.status === 'ABSENT' ? 'active-absent' : ''
                            }`}
                            onClick={() => handleStatusChange(st.student.id, 'ABSENT')}
                          >
                            Ausente
                          </button>
                          <button
                            type="button"
                            className={`att-btn ${
                              st.attendance?.status === 'JUSTIFIED' ? 'active-justified' : ''
                            }`}
                            onClick={() => handleStatusChange(st.student.id, 'JUSTIFIED')}
                          >
                            Justificado
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="p-4 text-center text-slate-400 italic">
                    No se encontraron alumnos coincidentes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginador del Modal */}
        <div className="flex justify-between items-center text-xs text-slate-600 pt-1">
          <span>
            Mostrando <strong>{paginatedStudents.length}</strong> de <strong>{filteredStudents.length}</strong> alumnos
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              ◀ Ant
            </Button>
            <span className="font-mono font-bold">
              {currentPage} / {totalPages}
            </span>
            <Button
              size="sm"
              variant="secondary"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              Sig ▶
            </Button>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex justify-end gap-2 pt-2 border-t">
          <Button variant="secondary" onClick={onClose}>
            {mode === 'VIEW' ? 'Cerrar' : 'Cancelar'}
          </Button>
          {mode === 'EDIT' && (
            <Button variant="primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : '💾 Guardar Cambios'}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}