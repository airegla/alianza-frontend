import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const ROLES_AVAILABLE = ['ADMIN', 'PROFESOR', 'ESTUDIANTE', 'SOCIO'];

export default function UserFormModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    dni: '',
    phone: '',
    password: '',
    roles: ['ESTUDIANTE'],
    isMember: false,
    memberNumber: '',
    notes: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        email: initialData.email || '',
        dni: initialData.dni || '',
        phone: initialData.phone || '',
        password: '',
        roles: initialData.roles || ['ESTUDIANTE'],
        isMember: Boolean(initialData.memberProfile || initialData.isMember),
        memberNumber: initialData.memberProfile?.memberNumber || initialData.memberNumber || '',
        notes: initialData.memberProfile?.notes || initialData.notes || '',
      });
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        dni: '',
        phone: '',
        password: '',
        roles: ['ESTUDIANTE'],
        isMember: false,
        memberNumber: '',
        notes: '',
      });
    }
  }, [initialData, isOpen]);

  const handleRoleToggle = (role) => {
    setFormData((prev) => {
      const exists = prev.roles.includes(role);
      const newRoles = exists ? prev.roles.filter((r) => r !== role) : [...prev.roles, role];
      return { ...prev, roles: newRoles };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Editar Usuario' : 'Nuevo Usuario'}>
      <form onSubmit={handleSubmit} className="user-form-space">
        {/* Grilla principal de campos personales */}
        <div className="form-grid">
          <Input
            label="Nombre"
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            required
          />
          <Input
            label="Apellido"
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            required
          />
          <Input
            label="DNI"
            value={formData.dni}
            onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
            required
          />
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          <Input
            label="Teléfono"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Input
            label={initialData ? 'Contraseña (opcional)' : 'Contraseña'}
            placeholder={initialData ? 'Dejar vacía para conservar' : '••••••••'}
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required={!initialData}
          />
        </div>

        {/* Sección de Selección de Roles */}
        <div className="form-section">
          <label className="section-label">Roles Asignados</label>
          <div className="roles-checkbox-group">
            {ROLES_AVAILABLE.map((role) => {
              const isSelected = formData.roles.includes(role);
              return (
                <label
                  key={role}
                  className={`role-chip-option ${isSelected ? 'selected' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleRoleToggle(role)}
                    className="sr-only"
                  />
                  {role}
                </label>
              );
            })}
          </div>
        </div>

        {/* Sección Perfil de Socio */}
        <div className="form-section">
          <label className="checkbox-row-label">
            <input
              type="checkbox"
              checked={formData.isMember || formData.roles.includes('SOCIO')}
              onChange={(e) => setFormData({ ...formData, isMember: e.target.checked })}
              className="checkbox-input"
            />
            <span className="font-semibold text-slate-800">Habilitar Perfil de Socio</span>
          </label>

          {(formData.isMember || formData.roles.includes('SOCIO')) && (
            <div className="member-fields-box">
              <Input
                label="Nº de Socio (autogenerado si se omite)"
                value={formData.memberNumber}
                onChange={(e) => setFormData({ ...formData, memberNumber: e.target.value })}
              />
              <Input
                label="Notas / Observaciones de Socio"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          )}
        </div>

        {/* Acciones de Modal */}
        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary">
            {initialData ? 'Guardar Cambios' : 'Crear Usuario'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}