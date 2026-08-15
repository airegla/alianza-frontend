/**
 * Nombre: userApi.js
 * Ruta relativa: frontend/src/api/userApi.js
 * Descripción: Módulo cliente de API para operaciones CRUD, consultas paginadas y filtrado de usuarios.
 */

import client from './client';

export const getUsers = async (params) => {
  const { data } = await client.get('/users', { params });
  return data;
};

export const getUserById = async (id) => {
  const { data } = await client.get(`/users/${id}`);
  return data;
};

export const createUser = async (userData) => {
  const { data } = await client.post('/users', userData);
  return data;
};

export const updateUser = async (id, userData) => {
  const { data } = await client.put(`/users/${id}`, userData);
  return data;
};

export const toggleUserStatus = async (id) => {
  const { data } = await client.patch(`/users/${id}/status`);
  return data;
};