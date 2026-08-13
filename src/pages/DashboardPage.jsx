import React from 'react';
import { useAuth } from '../hooks/useAuth';

export const DashboardPage = () => {
  const { user } = useAuth();

  return (
    <div className="bg-white p-8 rounded-lg border shadow-sm h-full">
      <h2 className="text-2xl font-bold text-slate-800">
        ¡Bienvenido/a, {user?.firstName}!
      </h2>
      <p className="text-slate-600 mt-2">
        Seleccioná una sección del menú superior para operar el sistema de gestión.
      </p>
      </div>
  );
};