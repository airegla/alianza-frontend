// src/api/accountApi.js
import client from './client.js';

export const getAccountStatement = async (userId) => {
  const res = await client.get(`/finance/account-statement/${userId}`);
  return res.data;
};

export const createDebit = async (data) => {
  const res = await client.post('/finance/debit', data);
  return res.data;
};

export const issueReceipt = async (data) => {
  const res = await client.post('/finance/receipts', data);
  return res.data;
};

export const cancelAccountMovement = async (id) => {
  const res = await client.patch(`/finance/account-movement/${id}/cancel`);
  return res.data;
};