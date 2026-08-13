import React from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userRoles = user?.roles || [];

  // Definición centralizada de menú con control de roles
  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', roles: null }, // Visible para todos
    { label: 'Usuarios', path: '/users', roles: ['ADMIN'] },
    { label: 'Académico', path: '/academic', roles: ['ADMIN', 'PROFESOR'] },
    { label: 'Aulas y Horarios', path: '/rooms', roles: ['ADMIN', 'PROFESOR'] },
    { label: 'Panel Docente', path: '/teacher', roles: ['ADMIN', 'PROFESOR'] },
    { label: 'Portal Alumno/Socio', path: '/portal', roles: ['ESTUDIANTE', 'SOCIO', 'ADMIN'] },
    { label: 'Caja y Finanzas', path: '/finance', roles: ['ADMIN'] },
    { label: 'Liquidación Docente', path: '/payroll', roles: ['ADMIN'] },
  ];

  // Filtrar enlaces visibles según los roles del usuario logueado
  const visibleMenuItems = menuItems.filter((item) => {
    if (!item.roles) return true;
    return item.roles.some((role) => userRoles.includes(role));
  });

  return (
    <div className="layout-container" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Barra Superior / Navbar */}
      <header
        style={{
          backgroundColor: '#1e293b',
          color: '#ffffff',
          padding: '12px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold', color: '#38bdf8' }}>
            Alianza Francesa
          </h2>
          <span style={{ fontSize: '0.85rem', backgroundColor: '#334155', padding: '4px 8px', borderRadius: '4px' }}>
            Reconquista
          </span>
        </div>

        {/* Info del Usuario Logueado */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>
              {user?.firstName} {user?.lastName}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              {userRoles.join(' | ')}
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              backgroundColor: '#ef4444',
              color: 'white',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: '500',
            }}
          >
            Salir
          </button>
        </div>
      </header>

      {/* Menú de Navegación Horizontal */}
      <nav
        style={{
          backgroundColor: '#0f172a',
          padding: '0 24px',
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          borderBottom: '1px solid #1e293b',
        }}
      >
        {visibleMenuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                color: isActive ? '#38bdf8' : '#94a3b8',
                textDecoration: 'none',
                padding: '12px 16px',
                fontSize: '0.9rem',
                fontWeight: isActive ? '600' : '400',
                borderBottom: isActive ? '2px solid #38bdf8' : '2px solid transparent',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease',
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Contenido Dinámico de la Página Activa */}
      <main style={{ flex: 1, padding: '24px', backgroundColor: '#f8fafc' }}>
        <Outlet />
      </main>
    </div>
  );
}