import React, { useState, useEffect } from 'react';
import { getUsers, createUser, updateUser, toggleUserStatus } from '../api/userApi';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import UserFormModal from '../blocks/UserFormModal';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1, totalItems: 0 });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Debounce para evitar peticiones en cada tecla (espera 350ms tras pausar la escritura)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Al cambiar la búsqueda o el filtro de rol, reinicia la paginación a la página 1
  useEffect(() => {
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [debouncedSearch, roleFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch,
        role: roleFilter,
      });

      setUsers(Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);

      if (res?.pagination) {
        setPagination((prev) => ({
          ...prev,
          totalPages: res.pagination.totalPages || 1,
          totalItems: res.pagination.totalItems || res.pagination.total || 0,
        }));
      } else {
        setPagination((prev) => ({ ...prev, totalPages: 1 }));
      }
    } catch (err) {
      console.error('Error al cargar usuarios:', err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [pagination.page, debouncedSearch, roleFilter]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= (pagination.totalPages || 1)) {
      setPagination((prev) => ({ ...prev, page: newPage }));
    }
  };

  const handleCreate = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (id) => {
    try {
      await toggleUserStatus(id);
      fetchUsers();
    } catch (err) {
      console.error('Error al cambiar estado:', err);
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (selectedUser) {
        await updateUser(selectedUser.id, formData);
      } else {
        await createUser(formData);
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      console.error('Error al guardar usuario:', err);
    }
  };

  const columns = [
    { key: 'dni', label: 'DNI' },
    {
      key: 'fullName',
      label: 'Nombre Completo',
      render: (row) => `${row.lastName}, ${row.firstName}`,
    },
    { key: 'email', label: 'Email' },
    {
      key: 'roles',
      label: 'Roles',
      render: (row) => (
        <div className="badge-group">
          {(row.roles || []).map((role) => (
            <Badge key={role} variant={role === 'ADMIN' ? 'danger' : role === 'SOCIO' ? 'info' : 'default'}>
              {role}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'active',
      label: 'Estado',
      render: (row) => (
        <Badge variant={row.active ? 'success' : 'warning'}>
          {row.active ? 'Activo' : 'Inactivo'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => (
        <div className="actions-cell">
          <Button variant="secondary" size="sm" onClick={() => handleEdit(row)}>
            Editar
          </Button>
          <Button
            variant={row.active ? 'danger' : 'success'}
            size="sm"
            onClick={() => handleToggleStatus(row.id)}
          >
            {row.active ? 'Desactivar' : 'Activar'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="users-page container">
      <div className="page-header">
        <div>
          <h2>Gestión de Usuarios y Socios</h2>
          <p className="subtitle">Administración de cuentas, perfiles y estados institucionales</p>
        </div>
        <Button variant="primary" onClick={handleCreate}>
          + Nuevo Usuario
        </Button>
      </div>

      <div className="filters-bar">
        <div className="search-wrapper">
          <Input
            placeholder="Buscar por nombre, DNI o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="select-input"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">Todos los Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="PROFESOR">Profesor</option>
          <option value="ESTUDIANTE">Estudiante</option>
          <option value="SOCIO">Socio</option>
        </select>
      </div>

      <Table columns={columns} data={users} loading={loading} />

      {/* Barra de Paginación */}
      <div className="pagination-bar">
        <div className="pagination-info">
          Página <strong>{pagination.page}</strong> de <strong>{pagination.totalPages || 1}</strong>
          {pagination.totalItems > 0 && ` (${pagination.totalItems} registros)`}
        </div>
        <div className="pagination-controls">
          <Button
            variant="secondary"
            size="sm"
            disabled={pagination.page <= 1 || loading}
            onClick={() => handlePageChange(pagination.page - 1)}
          >
            Anterior
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={pagination.page >= (pagination.totalPages || 1) || loading}
            onClick={() => handlePageChange(pagination.page + 1)}
          >
            Siguiente
          </Button>
        </div>
      </div>

      <UserFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={selectedUser}
      />
    </div>
  );
}