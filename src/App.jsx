import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';

// Layout con Navbar y Outlet
import MainLayout from './components/MainLayout';

// Páginas del sistema
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { RoomsPage } from './pages/RoomsPage';
import { PayrollPage } from './pages/PayrollPage';

import UsersPage from './pages/UsersPage';
import AcademicPage from './pages/AcademicPage';
import TeacherDashboardPage from './pages/TeacherDashboardPage';
import StudentPortalPage from './pages/StudentPortalPage';
import FinancePage from './pages/FinancePage';

// Componente para proteger rutas según autenticación y roles
function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-8 text-center font-bold text-slate-600">Cargando aplicación...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !user.roles?.some((role) => allowedRoles.includes(role))) {
    // Si no tiene el rol, redirige al dashboard pero permite que si ES admin acceda a payroll
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta pública */}
          <Route path="/login" element={<LoginPage />} />

          {/* Envoltorio principal con layout común */}
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route
              path="/users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <UsersPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/academic"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'PROFESOR']}>
                  <AcademicPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/rooms"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'PROFESOR']}>
                  <RoomsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/teacher"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'PROFESOR']}>
                  <TeacherDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/portal"
              element={
                <ProtectedRoute allowedRoles={['ESTUDIANTE', 'SOCIO', 'ADMIN']}>
                  <StudentPortalPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/finance"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <FinancePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/payroll"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <PayrollPage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Redirección por defecto a dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}