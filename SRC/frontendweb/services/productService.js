import api from './api';

export const searchProducts = (criteria = {}, page = 0, size = 10) =>
  api.post(`/product/search?page=${page}&size=${size}`, criteria, {
    headers: { 'Content-Type': 'application/json' }
  });

export const getAllProducts = () => api.get('/product/');
export const getProductById = id => api.get(`/product/${id}`);
export const getFeaturedProducts = () => api.get('/product/featured');
export const getProductsByCategory = c => api.get(`/product/category/${c}`);
