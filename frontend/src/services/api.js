import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Companies
export const companyAPI = {
  getAll: () => api.get('/companies'),
  getReadiness: (scores) => api.post('/companies/readiness', scores),
};

// Questions
export const questionAPI = {
  getByType: (type, count = 15) => api.get(`/questions/test/${type}?count=${count}`),
  getAll: (params) => api.get('/questions', { params }),
  create: (data) => api.post('/questions', data),
  update: (id, data) => api.put(`/questions/${id}`, data),
  delete: (id) => api.delete(`/questions/${id}`),
};

// Results
export const resultAPI = {
  submit: (data) => api.post('/results', data),
  getAll: () => api.get('/results'),
  getOne: (id) => api.get(`/results/${id}`),
  getRoadmap: () => api.get('/results/roadmap'),
};

// Dashboard
export const dashboardAPI = {
  getData: () => api.get('/dashboard'),
};

// Admin
export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getAnalytics: () => api.get('/admin/analytics'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  createCompany: (data) => api.post('/companies', data),
  updateCompany: (id, data) => api.put(`/companies/${id}`, data),
  deleteCompany: (id) => api.delete(`/companies/${id}`),
};

// Simulator
export const simulatorAPI = {
  start: (companyName) => api.get(`/simulator/start?companyName=${companyName}`),
  submit: (data) => api.post('/simulator/submit', data),
};

// Users
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
};

export default api;
