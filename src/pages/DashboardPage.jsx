/**
  * Nombre: DashboardPage.jsx
  * Ruta relativa: frontend/src/pages/DashboardPage.jsx
  * Descripción: Panel principal con branding institucional y tarjetas de acceso rápido filtradas por rol (ADMIN/PROFESOR/ESTUDIANTE-SOCIO).
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import '../styles/DashboardPage.css';

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const userRoles = user?.roles || [];
  const isAdmin = userRoles.includes('ADMIN');
  const isProfesor = userRoles.includes('PROFESOR');
  const isStudent = userRoles.includes('ESTUDIANTE') || userRoles.includes('SOCIO');

  const handleKey = (e, action) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  const getCards = () => {
    // ADMIN ve todo
    if (isAdmin) {
      return [
        { icon: '📚', title: 'Gestión Académica', desc: 'Cursos, Comisiones, Aulas e Inscripciones.', path: '/academic' },
        { icon: '🏫', title: 'Aulas y Horarios', desc: 'Ocupación de salas y grilla semanal.', path: '/rooms' },
        { icon: '👨‍🏫', title: 'Panel Docente', desc: 'Horarios, asistencia y liquidaciones.', path: '/teacher' },
        { icon: '🎓', title: 'Portal Alumno/Socio', desc: 'Vista de alumno para soporte.', path: '/portal' },
        { icon: '💳', title: 'Tesorería y Finanzas', desc: 'Cobro por ventanilla, arqueo y Cta Cte.', path: '/finance' },
        { icon: '💵', title: 'Liquidación Docente', desc: 'Cálculo y emisión de haberes.', path: '/payroll' },
      ];
    }
    // PROFESOR → solo aulas y panel docente (sin edición, sin académico)
    if (isProfesor) {
      return [
        { icon: '🏫', title: 'Aulas y Horarios', desc: 'Consulta de ocupación y grilla semanal. Solo lectura.', path: '/rooms' },
        { icon: '👨‍🏫', title: 'Panel Docente', desc: 'Mis horarios, toma de asistencia y liquidaciones.', path: '/teacher' },
      ];
    }
    // ESTUDIANTE / SOCIO → solo portal
    if (isStudent) {
      return [
        { icon: '🎓', title: 'Mi Portal Alumno', desc: 'Estado de cuenta, recibos, horarios y asistencias.', path: '/portal' },
      ];
    }
    return [];
  };

  const cards = getCards();

  return (
    <div className="dashboard-page container">
      <div className="dashboard-grid-layout">
        <div className="dashboard-welcome-panel">
          <div className="welcome-badge">Portal de Gestión</div>
          <h1 className="welcome-title">
            ¡Bienvenido/a, <span className="user-name">{user?.firstName || 'Usuario'}</span>!
          </h1>
          <p className="welcome-description">
            Has ingresado con éxito al Sistema de Gestión Integral de la Alianza Francesa. Accesos rápidos filtrados según tu rol.
          </p>

          <div className="dashboard-info-cards">
            {cards.map((card) => (
              <div
                key={card.path}
                className="info-card info-card--clickable"
                onClick={() => navigate(card.path)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => handleKey(e, () => navigate(card.path))}
                style={{ cursor: 'pointer' }}
              >
                <div className="info-card-icon">{card.icon}</div>
                <div className="info-card-text">
                  <h4>{card.title}</h4>
                  <p>{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-visual-panel">
          <div className="visual-content">
            <h2 className="french-welcome-title">Bienvenue sur votre portail d'administration.</h2>
            <div className="french-flag-card">
              <div className="flag-stripe stripe-blue"></div>
              <div className="flag-stripe stripe-white"></div>
              <div className="flag-stripe stripe-red"></div>
            </div>
            <div className="brand-label">
              Alianza Francesa <span className="pulse-reconquista">Reconquista</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;