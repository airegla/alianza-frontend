import client from './client';

export const getTeacherProfile = async () => {
  const { data } = await client.get('/teacher/profile');
  return data;
};

export const updateTeacherProfile = async (payload) => {
  const { data } = await client.put('/teacher/profile', payload);
  return data;
};

export const getAttendanceSheet = async (commissionId, date) => {
  const { data } = await client.get('/teacher/attendance', { params: { commissionId, date } });
  return data;
};

export const saveAttendanceSheet = async (payload) => {
  const { data } = await client.post('/teacher/attendance', payload);
  return data;
};

export const getAttendanceHistory = async (commissionId) => {
  const { data } = await client.get(`/teacher/attendance/history/${commissionId}`);
  return data;
};

export const createSubstitution = async (payload) => {
  const { data } = await client.post('/teacher/substitutions', payload);
  return data;
};

export const getSubstitutions = async (params) => {
  const { data } = await client.get('/teacher/substitutions', { params });
  return data;
};

export const getWorkedHoursDetail = async (month, year, teacherId = null) => {
  const params = { month, year };
  if (teacherId) params.teacherId = teacherId;

  const res = await client.get('/teacher/worked-hours', { params });
  return res.data;
};

export const getMyPayrolls = async () => {
  const { data } = await client.get('/payroll');
  return data;
};

export default {
  getTeacherProfile,
  updateTeacherProfile,
  getAttendanceSheet,
  saveAttendanceSheet,
  getAttendanceHistory,
  createSubstitution,
  getSubstitutions,
  getWorkedHoursDetail,
  getMyPayrolls,
};