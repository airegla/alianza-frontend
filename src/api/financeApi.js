/**
 * Nombre: financeApi.js
 * Ruta relativa: frontend/src/api/financeApi.js
 * Descripción: Cliente API para módulo financiero con llamadas para borrado/rollback
 */

import client from './client';

// Lista de Precios
export const getPrices = async () => {
  const res = await client.get('/finance/prices');
  return res.data;
};

export const createPriceItem = async (data) => {
  const res = await client.post('/finance/prices', data);
  return res.data;
};

export const updatePriceItem = async (id, data) => {
  const res = await client.put(`/finance/prices/${id}`, data);
  return res.data;
};

export const deletePriceItem = async (id) => {
  const res = await client.delete(`/finance/prices/${id}`);
  return res.data;
};

export const bulkUpdatePrices = async (items) => {
  const res = await client.post('/finance/prices/bulk', { items });
  return res.data;
};

// Cta Cte
export const getAccountStatement = async (userId) => {
  const res = await client.get(`/finance/account-statement/${userId}`);
  return res.data;
};

export const createDebit = async (data) => {
  const res = await client.post('/finance/debit', data);
  return res.data;
};

export const cancelAccountMovement = async (id) => {
  const res = await client.patch(`/finance/account-movement/${id}/cancel`);
  return res.data;
};

// Recibos y Ventanilla
export const issueReceipt = async (data) => {
  const res = await client.post('/finance/receipts', data);
  return res.data;
};

export const getReceipts = async (params) => {
  const res = await client.get('/finance/receipts', { params });
  return res.data;
};

export const updateReceiptPaymentMethod = async (id, paymentMethod) => {
  const res = await client.patch(`/finance/receipts/${id}/payment-method`, { paymentMethod });
  return res.data;
};

export const deleteReceipt = async (id) => {
  const res = await client.delete(`/finance/receipts/${id}`);
  return res.data;
};

export const rollbackReceipt = async (id) => {
  const res = await client.post(`/finance/receipts/${id}/rollback`);
  return res.data;
};

// Arqueo y Caja
export const getCurrentCashStatus = async () => {
  const res = await client.get('/finance/cash/current');
  return res.data;
};

export const createCashMovement = async (data) => {
  const res = await client.post('/finance/cash/movements', data);
  return res.data;
};

export const closeCashRegister = async (data) => {
  const res = await client.post('/finance/cash/close', data);
  return res.data;
};

export const getCashClosureHistory = async () => {
  const res = await client.get('/finance/cash/history');
  return res.data;
};

// Parámetros e Inscripciones
export const getSystemParameters = async () => {
  const res = await client.get('/finance/parameters');
  return res.data;
};

export const updateSystemParameters = async (data) => {
  const res = await client.put('/finance/parameters', data);
  return res.data;
};

export const getDebtorsReport = async () => {
  const res = await client.get('/finance/reports/debtors');
  return res.data;
};

export const getEnrollments = async (params) => {
  const res = await client.get('/finance/enrollments', { params });
  return res.data;
};

export const createEnrollment = async (data) => {
  const res = await client.post('/finance/enrollments', data);
  return res.data;
};

export const deleteEnrollment = async (id) => {
  const res = await client.delete(`/finance/enrollments/${id}`);
  return res.data;
};

export const generateMonthlyFees = async (data) => {
  const res = await client.post('/finance/generate-fees', data);
  return res.data;
};

export const getCashReportByClosure = async (closureId) => {
  const res = await client.get(`/finance/reports/cash/${closureId}`);
  return res.data;
};

export const getAccountMovements = async () => {
  const res = await client.get('/finance/movements');
  return res.data;
};

export const deleteAccountMovement = async (id) => {
  const res = await client.delete(`/finance/movements/${id}`);
  return res.data;
};

export default {
  getPrices,
  createPriceItem,
  updatePriceItem,
  deletePriceItem,
  bulkUpdatePrices,
  getAccountStatement,
  createDebit,
  cancelAccountMovement,
  issueReceipt,
  getReceipts,
  updateReceiptPaymentMethod,
  deleteReceipt,
  rollbackReceipt,
  getCurrentCashStatus,
  createCashMovement,
  closeCashRegister,
  getCashClosureHistory,
  getSystemParameters,
  updateSystemParameters,
  getDebtorsReport,
  getEnrollments,
  createEnrollment,
  deleteEnrollment,
  generateMonthlyFees,
  getCashReportByClosure,
  getAccountMovements,
  deleteAccountMovement,
};