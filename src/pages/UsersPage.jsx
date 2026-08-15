/**
 * Nombre: UsersPage.jsx
 * Ruta relativa: frontend/src/pages/UsersPage.jsx
 * Descripción: Administración usuarios con filtros en una fila y layout 2 columnas nuevo estilo.
 */

import React, { useState, useEffect } from 'react';
import { getUsers, createUser, updateUser, toggleUserStatus } from '../api/userApi';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { OneLine, FormSection } from '../ui/FormLayout';
import UserFormModal from '../blocks/UserFormModal';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page:1, limit:10, totalPages:1, totalItems:0 });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(()=>{ const t=setTimeout(()=> setDebouncedSearch(search), 350); return ()=>clearTimeout(t); }, [search]);
  useEffect(()=>{ setPagination((prev)=> ({...prev, page:1})); }, [debouncedSearch, roleFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res=await getUsers({ page:pagination.page, limit:pagination.limit, search:debouncedSearch, role:roleFilter });
      setUsers(Array.isArray(res?.data)? res.data : Array.isArray(res)? res : []);
      if(res?.pagination) setPagination((prev)=> ({...prev, totalPages:res.pagination.totalPages||1, totalItems:res.pagination.totalItems||res.pagination.total||0})); else setPagination((prev)=> ({...prev, totalPages:1}));
    } catch{ setUsers([]); } finally{ setLoading(false); }
  };
  useEffect(()=>{ fetchUsers(); }, [pagination.page, debouncedSearch, roleFilter]);

  const handlePageChange = (newPage) => { if(newPage>=1 && newPage<=(pagination.totalPages||1)) setPagination((prev)=> ({...prev, page:newPage})); };
  const handleCreate = () => { setSelectedUser(null); setIsModalOpen(true); };
  const handleEdit = (user) => { setSelectedUser(user); setIsModalOpen(true); };
  const handleToggleStatus = async (id) => { try{ await toggleUserStatus(id); fetchUsers(); } catch{} };
  const handleFormSubmit = async (formData) => { try{ if(selectedUser) await updateUser(selectedUser.id, formData); else await createUser(formData); setIsModalOpen(false); fetchUsers(); } catch{} };

  const columns = [
    { key:'dni', label:'DNI', render:(row)=> <span style={{ fontFamily:'monospace', fontWeight:600 }}>{row.dni||'-'}</span> },
    { key:'fullName', label:'Nombre Completo', render:(row)=> <strong>{row.lastName}, {row.firstName}</strong> },
    { key:'email', label:'Email', render:(row)=> <span style={{ fontFamily:'monospace', color:'#64748b' }}>{row.email}</span> },
    { key:'roles', label:'Roles', render:(row)=> <div style={{ display:'flex', flexWrap:'wrap', gap:'4px' }}>{(row.roles||[]).map((role)=> <Badge key={role} variant={role==='ADMIN'? 'danger': role==='SOCIO'? 'info': role==='PROFESOR'? 'warning':'default'} showDot>{role}</Badge>)}</div> },
    { key:'active', label:'Estado', render:(row)=> <Badge variant={row.active? 'success':'warning'} showDot>{row.active? 'Activo':'Inactivo'}</Badge> },
    { key:'actions', label:'Acciones', align:'right', render:(row)=> <div style={{ display:'flex', gap:'4px', justifyContent:'flex-end' }}><Button variant="outline" size="sm" onClick={()=>handleEdit(row)}>✏ Editar</Button><Button variant={row.active? 'danger':'success'} size="sm" onClick={()=>handleToggleStatus(row.id)}>{row.active? '🚫 Desactivar':'✅ Activar'}</Button></div> },
  ];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
      <OneLine>
        <div><h2 style={{ margin:0, fontSize:'18px', fontWeight:800 }}>Gestión de Usuarios y Socios</h2><p style={{ margin:0, fontSize:'12px', color:'#64748b' }}>Cuentas, perfiles y estados institucionales</p></div>
        <Button variant="primary" onClick={handleCreate} style={{ marginLeft:'auto' }}>➕ Nuevo Usuario</Button>
      </OneLine>

      <FormSection title="Filtros" icon="🔍">
        <OneLine>
          <Input placeholder="🔍 Buscar por nombre, DNI o email..." value={search} onChange={(e)=>setSearch(e.target.value)} />
          <select value={roleFilter} onChange={(e)=>setRoleFilter(e.target.value)} style={{ flex:'0 0 180px', padding:'8px', borderRadius:'8px', border:'1px solid #cbd5e1' }}><option value="">Todos los Roles</option><option value="ADMIN">Admin</option><option value="PROFESOR">Profesor</option><option value="ESTUDIANTE">Estudiante</option><option value="SOCIO">Socio</option></select>
        </OneLine>
      </FormSection>

      <FormSection title={`Usuarios (${pagination.totalItems||users.length})`} icon="👥">
        <Table columns={columns} data={users} loading={loading} emptyMessage="No se encontraron usuarios." />
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:'12px', fontSize:'12px', alignItems:'center' }}>
          <div style={{ color:'#64748b' }}>Página <strong>{pagination.page}</strong> de <strong>{pagination.totalPages||1}</strong>{pagination.totalItems>0 && <span> ({pagination.totalItems} registros)</span>}</div>
          <div style={{ display:'flex', gap:'8px' }}><Button variant="outline" size="sm" disabled={pagination.page<=1||loading} onClick={()=>handlePageChange(pagination.page-1)}>◀ Anterior</Button><Button variant="outline" size="sm" disabled={pagination.page>=(pagination.totalPages||1)||loading} onClick={()=>handlePageChange(pagination.page+1)}>Siguiente ▶</Button></div>
        </div>
      </FormSection>

      <UserFormModal isOpen={isModalOpen} onClose={()=>setIsModalOpen(false)} onSubmit={handleFormSubmit} initialData={selectedUser} />
    </div>
  );
}
