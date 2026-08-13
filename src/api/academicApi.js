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
  const res = await client.get('/rooms/calendar');
  return res.data;
};

// --- Cursos ---
export const getCourses = async (search = '') => {
  const res = await client.get('/academic/courses', { params: { search } });
  return res.data;
};

export const createCourse = async (data) => {
  const res = await client.post('/academic/courses', data);
  return res.data;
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
export const getCommissions = async () => {
  const res = await client.get('/academic/commissions');
  return res.data;
};

export const createCommission = async (data) => {
  const res = await client.post('/academic/commissions', data);
  return res.data;
};

export const updateCommission = async (id, commissionData) => {
  const { data } = await client.put(`/academic/commissions/${id}`, commissionData);
  return res.data;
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