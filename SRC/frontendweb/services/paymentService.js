import api from './api';

export const createPayment = (amount, paymentMethod) => {
  return api.get(`/payment/${amount}?method=${paymentMethod}`);
};
