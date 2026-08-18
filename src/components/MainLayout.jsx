/**
 * Nombre: MainLayout.jsx
 * Ruta relativa: frontend/src/components/MainLayout.jsx
 * Descripción: Layout principal con barra superior e items de navegación dinámica por rol.
 */

import React from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import '../styles/MainLayout.css';

export const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const userRoles = user?.roles || [];
  const isAdmin = userRoles.includes('ADMIN');
  const isProfesor = userRoles.includes('PROFESOR');
  const isStudent = userRoles.includes('ESTUDIANTE') || userRoles.includes('SOCIO');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavItems = () => {
    const items = [];
    items.push({ path: '/dashboard', label: 'Dashboard' });

    if (isAdmin) {
      items.push(
        { path: '/academic', label: 'Académico' },
        { path: '/rooms', label: 'Aulas y Horarios' },
        { path: '/teacher', label: 'Panel Docente' },
        { path: '/portal', label: 'Portal Alumnos' },
        { path: '/finance', label: 'Tesorería' },
        { path: '/payroll', label: 'Liquidación Docente' },
        { path: '/users', label: 'Usuarios' }
      );
    } else if (isProfesor) {
      items.push(
        { path: '/rooms', label: 'Aulas y Horarios' },
        { path: '/teacher', label: 'Panel Docente' }
      );
    } else if (isStudent) {
      items.push(
        { path: '/portal', label: 'Mi Portal' }
      );
    }
    return items;
  };

  const navItems = getNavItems();

  return (
    <div className="main-layout-container">
      <header className="main-header">
        <div className="main-brand-box">
          <h2 className="main-brand-title">Alianza Francesa</h2>
          <span className="main-brand-tag">Reconquista</span>
        </div>
        <div className="main-user-box">
          <div className="main-user-info">
            <div className="main-user-name">{user?.firstName} {user?.lastName}</div>
            <div className="main-user-roles">{userRoles.join(' | ')}</div>
          </div>
          <button onClick={handleLogout} className="main-logout-btn">Salir</button>
        </div>
      </header>

      <nav className="main-nav">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path} className={`main-nav-link ${isActive ? 'active' : ''}`}>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <main className="main-content">
        {children || <Outlet />}
      </main>
    </div>
  );
};

export default MainLayout;
