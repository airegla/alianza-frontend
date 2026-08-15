/**
 * Nombre de archivo: LoginPage.jsx
 * Ruta relativa: frontend/src/pages/LoginPage.jsx
 * Descripción: Vista de inicio de sesión con redirección automática al dashboard tras autenticación exitosa.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import '../styles/LoginPage.css';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Redirigir al dashboard si ya hay una sesión de usuario cargada
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales inválidas o error de conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-split-container">
      {/* LADO IZQUIERDO: FORMULARIO */}
      <div className="login-form-panel">
        <div className="login-form-wrapper">
          <div className="login-header">
            <h1 className="login-title">Iniciar Sesión</h1>
            <p className="login-subtitle">Ingresá tus credenciales para acceder al sistema</p>
          </div>

          {error && (
            <div className="login-error-alert">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <Input
              label="Correo Electrónico / Usuario"
              type="email"
              placeholder="ejemplo@alianza.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />

            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="form-actions">
              <Button type="submit" variant="primary" disabled={loading} className="w-full">
                {loading ? 'Ingresando...' : 'Entrar al Sistema'}
              </Button>
            </div>
          </form>

          <div className="login-footer">
            <p>© {new Date().getFullYear()} Alianza Francesa - Sistema de Gestión</p>
          </div>
        </div>
      </div>

      {/* LADO DERECHO: BRANDING CSS */}
      <div className="login-visual-panel">
        <div className="visual-content">
          <h2 className="french-welcome-title">
            Bienvenue sur votre portail d'administration.
          </h2>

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
  );
}