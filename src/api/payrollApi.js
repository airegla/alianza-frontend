import client from './client.js';

export const payrollApi = {
  previewPayroll: async (params) => {
    const res = await client.get('/payroll/preview', { params });
    return res.data;
  },
  createPayroll: async (data) => {
    const res = await client.post('/payroll', data);
    return res.data;
  },
  getPayrolls: async (params) => {
    const res = await client.get('/payroll', { params });
    return res.data;
  },
  getPayrollById: async (id) => {
    const res = await client.get(`/payroll/${id}`);
    return res.data;
  },
  updatePayrollStatus: async (id, status) => {
    const res = await client.patch(`/payroll/${id}/status`, { status });
    return res.data;
  },
  deletePayroll: async (id) => {
    const res = await client.delete(`/payroll/${id}`);
    return res.data;
  },
};

export default payrollApi;