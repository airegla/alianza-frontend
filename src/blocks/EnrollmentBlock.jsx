import React, { useState, useEffect, useMemo } from 'react';
import { getUsers } from '../api/userApi';
import { getCommissions } from '../api/academicApi';
import { getEnrollments, createEnrollment, deleteEnrollment } from '../api/financeApi';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { formatDate } from '../utils/formatters';

export default function EnrollmentBlock() {
  const [users, setUsers] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal y Formulario
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCommissionId, setSelectedCommissionId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Buscador, Filtro por Comisión y Paginación
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilterCommissionId, setSelectedFilterCommissionId] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [uRes, cRes, eRes] = await Promise.all([
        getUsers({ limit: 300 }),
        getCommissions(),
        getEnrollments(),
      ]);

      const userList = Array.isArray(uRes?.data) ? uRes.data : Array.isArray(uRes) ? uRes : [];
      setUsers(userList);

      const commList = Array.isArray(cRes) ? cRes : cRes?.data || [];
      setCommissions(commList);

      const enrList = Array.isArray(eRes?.data) ? eRes.data : Array.isArray(eRes) ? eRes : [];
      setEnrollments(enrList);
    } catch (err) {
      console.error('Error al cargar datos de inscripciones:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    setFormError(null);
    if (users.length > 0) setSelectedStudentId(String(users[0].id));
    if (commissions.length > 0) setSelectedCommissionId(String(commissions[0].id));
    setIsModalOpen(true);
  };

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCommissionId) {
      return setFormError('Por favor seleccioná un alumno y una comisión.');
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await createEnrollment({
        studentId: Number(selectedStudentId),
        commissionId: Number(selectedCommissionId),
      });

      alert('¡Alumno inscripto en la comisión con éxito!');
      setIsModalOpen(false);

      // Recargar lista
      const updated = await getEnrollments();
      setEnrollments(Array.isArray(updated?.data) ? updated.data : updated || []);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error al inscribir alumno.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEnrollment = async (id, studentName, courseName) => {
    if (window.confirm(`¿Dar de baja la inscripción de ${studentName} en ${courseName}?`)) {
      try {
        await deleteEnrollment(id);
        alert('Inscripción dada de baja correctamente.');
        const updated = await getEnrollments();
        setEnrollments(Array.isArray(updated?.data) ? updated.data : updated || []);
      } catch (err) {
        alert('Error al dar de baja.');
      }
    }
  };

  // COMBINACIÓN DE FILTROS: Buscador Texto + Comisión Seleccionada
  const filteredEnrollments = useMemo(() => {
    return enrollments.filter((r) => {
      // 1. Filtro por comisión específica
      if (
        selectedFilterCommissionId &&
        String(r.commission?.id) !== String(selectedFilterCommissionId)
      ) {
        return false;
      }

      // 2. Filtro por término de búsqueda (Alumno, DNI, Curso, Código)
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const studentName = `${r.student?.lastName || ''} ${r.student?.firstName || ''}`.toLowerCase();
        const dni = (r.student?.dni || '').toLowerCase();
        const courseCode = (r.commission?.course?.code || '').toLowerCase();
        const courseName = (r.commission?.course?.name || '').toLowerCase();
        const commName = (r.commission?.name || '').toLowerCase();

        return (
          studentName.includes(term) ||
          dni.includes(term) ||
          courseCode.includes(term) ||
          courseName.includes(term) ||
          commName.includes(term)
        );
      }

      return true;
    });
  }, [enrollments, searchTerm, selectedFilterCommissionId]);

  // EXPORTACIÓN A CSV
  const handleExportCSV = () => {
    if (filteredEnrollments.length === 0) {
      return alert('No hay registros de inscripciones para exportar.');
    }

    const headers = [
      'Apellido',
      'Nombre',
      'DNI',
      'Email',
      'Código Curso',
      'Curso',
      'Comisión',
      'Fecha Inscripción',
      'Estado',
    ];

    const rows = filteredEnrollments.map((r) => [
      `"${r.student?.lastName || ''}"`,
      `"${r.student?.firstName || ''}"`,
      `"${r.student?.dni || ''}"`,
      `"${r.student?.email || ''}"`,
      `"${r.commission?.course?.code || ''}"`,
      `"${r.commission?.course?.name || ''}"`,
      `"${r.commission?.name || ''}"`,
      `"${formatDate(r.createdAt)}"`,
      `"${r.status || 'ACTIVA'}"`,
    ]);

    // Encabezado BOM para correcta codificación de caracteres en Excel (\uFEFF)
    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `Inscripciones_Alianza_Francesa_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Paginación
  const totalPages = Math.ceil(filteredEnrollments.length / pageSize) || 1;

  const paginatedEnrollments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEnrollments.slice(start, start + pageSize);
  }, [filteredEnrollments, currentPage, pageSize]);

  // Reset a página 1 cuando cambia un filtro
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedFilterCommissionId]);

  const columns = [
    {
      key: 'student',
      label: 'Alumno / Estudiante',
      render: (r) => (
        <strong className="text-slate-900">
          {r.student?.lastName}, {r.student?.firstName}
        </strong>
      ),
    },
    { key: 'dni', label: 'DNI', render: (r) => r.student?.dni || '-' },
    {
      key: 'course',
      label: 'Curso / Comisión Asignada',
      render: (r) => (
        <span>
          <strong className="text-sky-700">{r.commission?.course?.code}</strong> - {r.commission?.course?.name} ({r.commission?.name})
        </span>
      ),
    },
    { key: 'createdAt', label: 'Fecha Inscripción', render: (r) => formatDate(r.createdAt) },
    { key: 'status', label: 'Estado', render: (r) => <Badge variant="success">{r.status || 'ACTIVA'}</Badge> },
    {
      key: 'actions',
      label: 'Acción',
      render: (r) => (
        <Button
          size="sm"
          variant="danger"
          onClick={() => handleDeleteEnrollment(r.id, `${r.student?.lastName}, ${r.student?.firstName}`, r.commission?.course?.name)}
        >
          🚫 Dar de Baja
        </Button>
      ),
    },
  ];

  return (
    <div className="academic-card space-y-4">
      {/* Encabezado con Botón de Modal */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-200 pb-3">
        <div>
          <h3 className="academic-card-title">Inscripción y Asignación de Comisiones</h3>
          <p className="academic-card-subtitle">Gestión y registro de estudiantes inscriptos en comisiones activas.</p>
        </div>
        <Button variant="primary" onClick={handleOpenModal}>
          ➕ Nueva Inscripción
        </Button>
      </div>

      {/* Barra de Filtros: Buscador + Filtro por Comisión + Exportación CSV */}
      <div className="filters-bar flex flex-col md:flex-row gap-3 items-center">
        <div className="search-wrapper flex-1 w-full">
          <input
            type="text"
            placeholder="🔍 Buscar por alumno, DNI, código de curso, materia o comisión..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-input w-full"
          />
        </div>

        <div className="w-full md:w-64">
          <select
            value={selectedFilterCommissionId}
            onChange={(e) => setSelectedFilterCommissionId(e.target.value)}
            className="select-input w-full font-semibold"
          >
            <option value="">-- Todas las Comisiones --</option>
            {commissions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.course?.code ? `${c.course.code} - ` : ''}{c.course?.name || ''} ({c.name})
              </option>
            ))}
          </select>
        </div>

        <Button variant="secondary" onClick={handleExportCSV} className="w-full md:w-auto whitespace-nowrap">
          📥 Exportar CSV
        </Button>
      </div>

      {/* Tabla con resultados filtrados */}
      <div className="space-y-2">
        <Table
          columns={columns}
          data={paginatedEnrollments}
          loading={loading}
          emptyMessage={
            searchTerm || selectedFilterCommissionId
              ? 'No se encontraron inscripciones que coincidan con los filtros aplicados.'
              : 'No hay alumnos inscriptos registrados actualmente.'
          }
        />
      </div>

      {/* Paginador */}
      <div className="pagination-bar">
        <span>
          Mostrando {paginatedEnrollments.length} de {filteredEnrollments.length} inscripciones (Página {currentPage} de {totalPages})
        </span>
        <div className="pagination-controls">
          <Button
            variant="secondary"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            ◀ Anterior
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            Siguiente ▶
          </Button>
        </div>
      </div>

      {/* Modal de Nueva Inscripción */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="📌 Registrar Nueva Inscripción"
      >
        <form onSubmit={handleEnrollSubmit} className="user-form-space">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-md">
              {formError}
            </div>
          )}

          <div className="input-group">
            <label>Alumno / Estudiante</label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="select-input font-bold"
              required
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.lastName}, {u.firstName} (DNI: {u.dni || 'S/D'})
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Comisión / Curso Destino</label>
            <select
              value={selectedCommissionId}
              onChange={(e) => setSelectedCommissionId(e.target.value)}
              className="select-input font-bold"
              required
            >
              {commissions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.course?.code} - {c.course?.name} ({c.name})
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Guardando...' : '📌 Confirmar e Inscribir'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}