/**
 * Nombre: academicApi.js
 * Ruta relativa: frontend/src/api/academicApi.js
 * Descripción: Cliente Axios para el módulo académico (aulas, cursos y comisiones) con desestructuración unificada de respuestas HTTP.
 */

import client from './client';

// --- Aulas ---
export const getRooms = async () => {
  const { data } = await client.get('/academic/rooms');
  return data;
};

export const createRoom = async (roomData) => {
  const { data } = await client.post('/academic/rooms', roomData);
  return data;
};

export const updateRoom = async (id, roomData) => {
  const { data } = await client.put(`/academic/rooms/${id}`, roomData);
  return data;
};

export const deleteRoom = async (id) => {
  const { data } = await client.delete(`/academic/rooms/${id}`);
  return data;
};

export const getRoomCalendar = async () => {
  const { data } = await client.get('/rooms/calendar');
  return data;
};

// --- Cursos ---
export const getCourses = async (search = '') => {
  const { data } = await client.get('/academic/courses', { params: { search } });
  return data;
};

export const createCourse = async (courseData) => {
  const { data } = await client.post('/academic/courses', courseData);
  return data;
};

export const updateCourse = async (id, courseData) => {
  const { data } = await client.put(`/academic/courses/${id}`, courseData);
  return data;
};

export const deleteCourse = async (id) => {
  const { data } = await client.delete(`/academic/courses/${id}`);
  return data;
};

// --- Comisiones ---
export const getCommissions = async (params) => {
  const { data } = await client.get('/academic/commissions', { params });
  return data;
};

export const createCommission = async (commissionData) => {
  const { data } = await client.post('/academic/commissions', commissionData);
  return data;
};

export const updateCommission = async (id, commissionData) => {
  const { data } = await client.put(`/academic/commissions/${id}`, commissionData);
  return data;
};

export const deleteCommission = async (id) => {
  const { data } = await client.delete(`/academic/commissions/${id}`);
  return data;
};

// Objeto agrupador
export const academicApi = {
  getRooms,
  createRoom,
  updateRoom,
  deleteRoom,
  getRoomCalendar,
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getCommissions,
  createCommission,
  updateCommission,
  deleteCommission,
};

export default academicApi;