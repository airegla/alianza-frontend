/**
 * Nombre: UserFormModal.jsx
 * Ruta relativa: frontend/src/blocks/UserFormModal.jsx
 * Descripción: Modal de usuarios con distribución en 2 columnas.
 */

import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TwoCol, FormSection } from '../ui/FormLayout';

const ROLES_AVAILABLE = ['ADMIN', 'PROFESOR', 'ESTUDIANTE', 'SOCIO'];

export default function UserFormModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', dni: '', phone: '', password: '',
    roles: ['ESTUDIANTE'], isMember: false, memberNumber: '', notes: '',
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        email: initialData.email || '',
        dni: initialData.dni || '',
        phone: initialData.phone || '',
        password: '',
        roles: initialData.roles?.length ? initialData.roles : ['ESTUDIANTE'],
        isMember: Boolean(initialData.memberProfile || initialData.isMember || (initialData.roles || []).includes('SOCIO')),
        memberNumber: initialData.memberProfile?.memberNumber || initialData.memberNumber || '',
        notes: initialData.memberProfile?.notes || initialData.notes || '',
      });
    } else {
      setFormData({ firstName: '', lastName: '', email: '', dni: '', phone: '', password: '', roles: ['ESTUDIANTE'], isMember: false, memberNumber: '', notes: '' });
    }
    setError(null);
  }, [initialData, isOpen]);

  const handleRoleToggle = (role) => {
    setFormData((prev) => {
      const exists = prev.roles.includes(role);
      let newRoles = exists ? prev.roles.filter((r) => r !== role) : [...prev.roles, role];
      if (newRoles.length === 0) return prev;
      return { ...prev, roles: newRoles, isMember: role === 'SOCIO' ? !exists : prev.isMember || newRoles.includes('SOCIO') };
    });
  };

  const handleMemberToggle = (checked) => {
    setFormData((prev) => {
      let newRoles = [...prev.roles];
      if (checked && !newRoles.includes('SOCIO')) newRoles.push('SOCIO');
      if (!checked) { newRoles = newRoles.filter((r) => r !== 'SOCIO'); if (newRoles.length === 0) newRoles = ['ESTUDIANTE']; }
      return { ...prev, isMember: checked, roles: newRoles };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.roles.length === 0) { setError('Asigná al menos un rol'); return; }
    setSubmitting(true); setError(null);
    try { await onSubmit?.(formData); } catch (err) { setError(err.response?.data?.message || 'Error al guardar'); }
    finally { setSubmitting(false); }
  };

  const isSocioActive = formData.isMember || formData.roles.includes('SOCIO');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Editar Usuario' : 'Nuevo Usuario'}>
      <form onSubmit={handleSubmit} className="block-flex-col-gap">
        {error && <div className="modal-alert-error">{error}</div>}

        {/* IDENTIDAD */}
        <FormSection title="Identidad" icon="👤">
          <TwoCol>
            <Input label="Nombre" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} required />
            <Input label="Apellido" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} required />
            <Input label="DNI" value={formData.dni} onChange={(e) => setFormData({ ...formData, dni: e.target.value })} required />
            <Input label="Teléfono" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
          </TwoCol>
        </FormSection>

        {/* ACCESO */}
        <FormSection title="Acceso al sistema" icon="🔐">
          <TwoCol>
            <Input label="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            <Input label={initialData ? 'Contraseña (vacía = conserva)' : 'Contraseña'} type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required={!initialData} />
          </TwoCol>
        </FormSection>

        {/* ROLES */}
        <FormSection title="Roles" icon="🎭" variant="muted">
          <div className="ui-oneline">
            {ROLES_AVAILABLE.map((role) => {
              const sel = formData.roles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleToggle(role)}
                  className={`academic-tab-chip ${sel ? 'active' : ''}`}
                >
                  {sel ? '✓ ' : '+ '}{role}
                </button>
              );
            })}
          </div>
        </FormSection>

        {/* SOCIO */}
        <div className={isSocioActive ? 'modal-alert-success' : 'ui-form-section'}>
          <label style={{ display: 'flex', gap: '8px', alignItems: 'center', fontWeight: 700, cursor: 'pointer' }}>
            <input type="checkbox" checked={isSocioActive} onChange={(e) => handleMemberToggle(e.target.checked)} style={{ width: '16px', height: '16px' }} />
            🤝 Habilitar Perfil de Socio
          </label>
          {isSocioActive && (
            <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #bbf7d0' }}>
              <TwoCol>
                <Input label="Nº de Socio" value={formData.memberNumber} onChange={(e) => setFormData({ ...formData, memberNumber: e.target.value })} placeholder="Autogenerado" />
                <Input label="Notas" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Familia, convenio..." />
              </TwoCol>
            </div>
          )}
        </div>

        <div className="block-actions-right">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" isLoading={submitting}>{initialData ? '💾 Guardar' : '👤 Crear'}</Button>
        </div>
      </form>
    </Modal>
  );
}
