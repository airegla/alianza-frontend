import client from './client';

export const getStudentCtaCte = async () => {
  const { data } = await client.get('/student/cta-cte');
  return data;
};

export const getStudentReceipts = async () => {
  const { data } = await client.get('/student/receipts');
  return data;
};

export const getStudentSchedule = async () => {
  const { data } = await client.get('/student/schedule');
  return data;
};

export const getStudentAttendance = async () => {
  const { data } = await client.get('/student/attendance');
  return data;
};

export const getStudentCourses = async () => {
  const { data } = await client.get('/student/courses');
  return data;
};

export const getStudentProfile = async () => {
  const { data } = await client.get('/student/profile');
  return data;
};

export const updateStudentProfile = async (profileData) => {
  const { data } = await client.put('/student/profile', profileData);
  return data;
};

export default {
  getStudentCtaCte,
  getStudentReceipts,
  getStudentSchedule,
  getStudentAttendance,
  getStudentCourses,
  getStudentProfile,
  updateStudentProfile,
};