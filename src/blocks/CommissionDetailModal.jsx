import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

const DAYS_MAP = { 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado', 7: 'Domingo' };

export default function CommissionDetailModal({ isOpen, onClose, commission, onEdit }) {
  if (!commission) return null;

  const students = (commission.enrollments || []).map((e) => e.student).filter(Boolean);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Detalle: ${commission.course?.name || 'Comisión'}`}>
      <div className="user-form-space">
        {/* Cabecera de Datos Principales */}
        <div className="bg-slate-900 text-white p-4 rounded-lg shadow-sm space-y-2">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-lg font-bold text-sky-400">{commission.name}</h4>
              <p className="text-xs text-slate-300">{commission.course?.code} - {commission.course?.name}</p>
            </div>
            <span className="px-2.5 py-1 text-xs font-semibold rounded bg-sky-900 text-sky-200">
              Cupo: {students.length} / {commission.quota}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs text-slate-200">
            <div>
              <strong>📍 Aula:</strong> {commission.room?.name || 'Sin aula'}
            </div>
            <div>
              <strong>🗓 Horario:</strong> {DAYS_MAP[commission.dayOfWeek]} {commission.startTime} - {commission.endTime} hs
            </div>
            <div className="col-span-2">
              <strong>👤 Docente:</strong> {commission.teacher ? `${commission.teacher.lastName}, ${commission.teacher.firstName} (${commission.teacher.email})` : 'Sin asignar'}
            </div>
          </div>
        </div>

        {/* Nómina de Alumnos Inscriptos */}
        <div className="form-section">
          <div className="flex justify-between items-center mb-2">
            <h5 className="font-bold text-slate-800 text-sm">Alumnos Inscriptos ({students.length})</h5>
          </div>

          {students.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-2">No hay alumnos inscriptos actualmente en esta comisión.</p>
          ) : (
            <div className="max-h-48 overflow-y-auto border border-slate-200 rounded">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-semibold sticky top-0">
                  <tr>
                    <th className="p-2 border-b">DNI</th>
                    <th className="p-2 border-b">Nombre Completo</th>
                    <th className="p-2 border-b">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((st) => (
                    <tr key={st.id} className="border-b hover:bg-slate-50">
                      <td className="p-2 font-mono">{st.dni}</td>
                      <td className="p-2 font-medium">{st.lastName}, {st.firstName}</td>
                      <td className="p-2 text-slate-500">{st.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Acciones */}
        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              onClose();
              onEdit(commission);
            }}
          >
            ✏️ Editar Horario / Aula
          </Button>
        </div>
      </div>
    </Modal>
  );
}