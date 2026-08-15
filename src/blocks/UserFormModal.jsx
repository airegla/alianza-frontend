/**
 * Nombre: UserFormModal.jsx
 * Ruta relativa: frontend/src/blocks/UserFormModal.jsx
 * Descripción: Modal de usuarios con distribución forzada en 2 columnas (Identidad 2col, Acceso 2col, Roles 1 línea, Socio 2col) sin depender de Tailwind.
 */

import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

import { TwoCol, OneLine, FormSection } from '../ui/FormLayout';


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
        roles: initialData.roles?.length? initialData.roles : ['ESTUDIANTE'],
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
      let newRoles = exists? prev.roles.filter((r) => r!== role) : [...prev.roles, role];
      if (newRoles.length === 0) return prev;
      return {...prev, roles: newRoles, isMember: role === 'SOCIO'?!exists : prev.isMember || newRoles.includes('SOCIO') };
    });
  };

  const handleMemberToggle = (checked) => {
    setFormData((prev) => {
      let newRoles = [...prev.roles];
      if (checked &&!newRoles.includes('SOCIO')) newRoles.push('SOCIO');
      if (!checked) { newRoles = newRoles.filter((r) => r!== 'SOCIO'); if (newRoles.length === 0) newRoles = ['ESTUDIANTE']; }
      return {...prev, isMember: checked, roles: newRoles };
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

  // Estilos forzados que no dependen de Tailwind
  const twoCol = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' };
  const oneLine = { display: 'flex', flexDirection: 'row', gap: '8px', flexWrap: 'nowrap', overflowX: 'auto', paddingBottom: '4px' };
  const card = { border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff', padding: '14px' };
  const sectionTitle = { fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#475569', marginBottom: '10px', display: 'flex', gap: '6px' };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData? 'Editar Usuario' : 'Nuevo Usuario'}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '12px' }}>
        {error && <div style={{ padding: '10px', background: '#fff1f2', border: '1px solid #fecdd3', color: '#9f1239', borderRadius: '8px', fontWeight: 700 }}>{error}</div>}

        {/* IDENTIDAD — 2 columnas forzadas */}
        <div style={card}>
          <div style={sectionTitle}>👤 Identidad</div>
          <div style={twoCol}>
            <Input label="Nombre" value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value })} required />
            <Input label="Apellido" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value })} required />
            <Input label="DNI" value={formData.dni} onChange={(e) => setFormData({...formData, dni: e.target.value })} required />
            <Input label="Teléfono" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value })} />
          </div>
        </div>

        {/* ACCESO — 2 columnas forzadas */}
        <div style={card}>
          <div style={sectionTitle}>🔐 Acceso al sistema</div>
          <div style={twoCol}>
            <Input label="Email" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value })} required />
            <Input label={initialData? 'Contraseña (vacía = conserva)' : 'Contraseña'} type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value })} required={!initialData} />
          </div>
        </div>

        {/* ROLES — una sola línea */}
        <div style={{...card, background: '#f8fafc'}}>
          <div style={sectionTitle}>🎭 Roles — una sola línea</div>
          <div style={oneLine}>
            {ROLES_AVAILABLE.map((role) => {
              const sel = formData.roles.includes(role);
              return (
                <button key={role} type="button" onClick={() => handleRoleToggle(role)}
                  style={{
                    flex: '0 0 auto', padding: '8px 14px', borderRadius: '999px', border: `1px solid ${sel? '#0ea5e9' : '#cbd5e1'}`,
                    background: sel? '#0284c7' : '#fff', color: sel? '#fff' : '#334155', fontWeight: 800, fontSize: '11px', cursor: 'pointer', whiteSpace: 'nowrap'
                  }}>
                  {sel? '✓ ' : '+ '}{role}
                </button>
              );
            })}
          </div>
        </div>

        {/* SOCIO — 2 columnas forzadas cuando se activa */}
        <div style={{...card, borderStyle: isSocioActive? 'solid' : 'dashed', background: isSocioActive? '#ecfdf5' : '#fff', borderColor: isSocioActive? '#6ee7b7' : '#cbd5e1'}}>
          <label style={{ display: 'flex', gap: '8px', alignItems: 'center', fontWeight: 700, cursor: 'pointer' }}>
            <input type="checkbox" checked={isSocioActive} onChange={(e) => handleMemberToggle(e.target.checked)} style={{ width: '16px', height: '16px' }} />
            🤝 Habilitar Perfil de Socio
          </label>
          {isSocioActive && (
            <div style={{...twoCol, marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #a7f3d0'}}>
              <Input label="Nº de Socio" value={formData.memberNumber} onChange={(e) => setFormData({...formData, memberNumber: e.target.value })} placeholder="Autogenerado" />
              <Input label="Notas" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value })} placeholder="Familia, convenio..." />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" isLoading={submitting}>{initialData? '💾 Guardar' : '👤 Crear'}</Button>
        </div>
      </form>
    </Modal>
  );
}