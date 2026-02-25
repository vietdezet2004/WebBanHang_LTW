import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000'
});

api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

api.interceptors.response.use(
  response => response,
  error => {
    const { response } = error;
    if (response) {
      const msg = response.data?.message || '';
      if (
        response.status === 401 ||
        /expired/i.test(msg) ||
        (response.status === 500 &&
          /ExpiredJwtException/.test(response.data?.trace || ''))
      ) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        alert('Phiên làm việc đã hết hạn, vui lòng đăng nhập lại.');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const getAdminOrders = () => {
  return api.get('/admin/orders');
};

export default api;
