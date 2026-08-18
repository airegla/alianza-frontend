/**
 * Nombre: EnrollmentBlock.jsx
 * Ruta relativa: frontend/src/blocks/EnrollmentBlock.jsx
 * Descripción: Bloque de inscripciones con formulario modal y tabla paginada.
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getUsers } from '../api/userApi';
import { getCommissions } from '../api/academicApi';
import { getEnrollments, createEnrollment, deleteEnrollment } from '../api/financeApi';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { TwoCol, OneLine, FormSection } from '../ui/FormLayout';

export default function EnrollmentBlock() {
  const [students, setStudents] = useState([]);
  const [studentSearchInput, setStudentSearchInput] = useState('');
  const [isSearchingStudents, setIsSearchingStudents] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [commissions, setCommissions] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCommissionId, setSelectedCommissionId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchInitial();
  }, []);

  const fetchInitial = async () => {
    setLoading(true);
    try {
      const [commsRes, enrollRes] = await Promise.all([
        getCommissions().catch(() => []),
        getEnrollments().catch(() => []),
      ]);
      const cList = Array.isArray(commsRes) ? commsRes : commsRes?.data || [];
      const eList = Array.isArray(enrollRes) ? enrollRes : enrollRes?.data || [];
      setCommissions(cList);
      setEnrollments(eList);
      if (cList.length > 0) setSelectedCommissionId(String(cList[0].id));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(async () => {
      setIsSearchingStudents(true);
      try {
        const res = await getUsers({
          role: 'ESTUDIANTE',
          search: studentSearchInput.trim(),
          limit: 30,
        });
        const list = res?.data || (Array.isArray(res) ? res : []);
        setStudents(list);
      } catch (err) {
        console.error('Error al buscar estudiantes:', err);
      } finally {
        setIsSearchingStudents(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [studentSearchInput]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredEnrollments = useMemo(() => {
    if (!search.trim()) return enrollments;
    const term = search.toLowerCase();
    return enrollments.filter((e) => {
      const studentName = `${e.student?.lastName || ''} ${e.student?.firstName || ''} ${e.student?.dni || ''}`.toLowerCase();
      const commName = `${e.commission?.name || ''} ${e.commission?.course?.name || ''}`.toLowerCase();
      return studentName.includes(term) || commName.includes(term);
    });
  }, [enrollments, search]);

  const totalPages = Math.ceil(filteredEnrollments.length / pageSize) || 1;
  const paginatedEnrollments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEnrollments.slice(start, start + pageSize);
  }, [filteredEnrollments, currentPage]);

  const handleSelectStudent = (student) => {
    setSelectedStudent(student);
    setIsDropdownOpen(false);
    setStudentSearchInput('');
  };

  const handleClearStudent = () => {
    setSelectedStudent(null);
    setStudentSearchInput('');
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !selectedCommissionId) {
      return alert('Seleccioná alumno y comisión');
    }

    setSubmitting(true);
    try {
      await createEnrollment({
        studentId: Number(selectedStudent.id),
        commissionId: Number(selectedCommissionId),
      });
      const enrollRes = await getEnrollments().catch(() => []);
      setEnrollments(Array.isArray(enrollRes) ? enrollRes : enrollRes?.data || []);
      handleClearStudent();
      setIsModalOpen(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Error al inscribir');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar inscripción?')) return;
    try {
      await deleteEnrollment(id);
      setEnrollments((prev) => prev.filter((en) => en.id !== id));
    } catch {
      alert('Error al eliminar');
    }
  };

  const columns = [
    {
      key: 'student',
      label: 'Alumno',
      render: (row) => (
        <div>
          <strong style={{ color: '#0f172a' }}>
            {row.student?.lastName}, {row.student?.firstName}
          </strong>
          <div style={{ fontFamily: 'monospace', fontSize: '11px', color: '#64748b' }}>
            DNI: {row.student?.dni || 'S/D'}
          </div>
        </div>
      ),
    },
    {
      key: 'commission',
      label: 'Comisión',
      render: (row) => (
        <div>
          <span style={{ fontWeight: 700, color: '#0284c7' }}>
            {row.commission?.course?.name || 'Curso'}
          </span>
          <div style={{ fontSize: '11px' }}>{row.commission?.name}</div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Estado',
      render: () => <Badge variant="success" showDot>Activo</Badge>,
    },
    {
      key: 'actions',
      label: 'Acción',
      align: 'right',
      render: (row) => (
        <Button variant="danger" size="sm" onClick={() => handleDelete(row.id)}>
          Borrar
        </Button>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <OneLine>
        <Input
          placeholder="🔍 Buscar por alumno, DNI o comisión..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
        />
        <Button variant="primary" onClick={() => setIsModalOpen(true)} style={{ marginLeft: 'auto', flex: '0 0 auto' }}>
          ➕ Nueva Inscripción
        </Button>
      </OneLine>

      <FormSection title={`Inscripciones Registradas (${filteredEnrollments.length})`} icon="📚">
        <Table
          columns={columns}
          data={paginatedEnrollments}
          loading={loading}
          emptyMessage="No hay inscripciones registradas."
        />

        {/* Paginador */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', fontSize: '12px' }}>
            <span style={{ color: '#64748b' }}>
              Página {currentPage} de {totalPages}
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                ◀ Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Siguiente ▶
              </Button>
            </div>
          </div>
        )}
      </FormSection>

      {/* Modal Nueva Inscripción */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="📌 Registrar Nueva Inscripción">
        <form onSubmit={handleEnroll} style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px' }}>
          <TwoCol>
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                Alumno (Estudiante)
              </label>

              {selectedStudent ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: '#f0f9ff', border: '1px solid #7dd3fc', borderRadius: '8px' }}>
                  <div>
                    <strong style={{ color: '#0369a1', fontSize: '13px' }}>
                      {selectedStudent.lastName}, {selectedStudent.firstName}
                    </strong>
                    <span style={{ fontSize: '11px', color: '#0284c7', marginLeft: '8px', fontFamily: 'monospace' }}>
                      (DNI: {selectedStudent.dni || 'S/D'})
                    </span>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={handleClearStudent}>
                    ✕ Cambiar
                  </Button>
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    placeholder="🔍 Escribí Nombre, Apellido o DNI para buscar..."
                    value={studentSearchInput}
                    onChange={(e) => {
                      setStudentSearchInput(e.target.value);
                      setIsDropdownOpen(true);
                    }}
                    onFocus={() => setIsDropdownOpen(true)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 500 }}
                  />

                  {isDropdownOpen && (
                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50, marginTop: '4px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', maxHeight: '220px', overflowY: 'auto' }}>
                      {isSearchingStudents ? (
                        <div style={{ padding: '10px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>
                          Buscando estudiantes...
                        </div>
                      ) : students.length > 0 ? (
                        students.map((s) => (
                          <div
                            key={s.id}
                            onClick={() => handleSelectStudent(s)}
                            style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = '#fff')}
                          >
                            <strong>{s.lastName}, {s.firstName}</strong>
                            <span style={{ fontFamily: 'monospace', color: '#64748b', fontSize: '11px' }}>
                              DNI: {s.dni || 'S/D'}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div style={{ padding: '10px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                          No se encontraron alumnos
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                Comisión / Curso
              </label>
              <select
                value={selectedCommissionId}
                onChange={(e) => setSelectedCommissionId(e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 600, fontSize: '12px' }}
              >
                <option value="">-- Seleccione Comisión --</option>
                {commissions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.course?.name || 'Curso'} - {c.name} ({c.quota} cupos)
                  </option>
                ))}
              </select>
            </div>
          </TwoCol>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting}>
              📌 Inscribir Alumno
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}