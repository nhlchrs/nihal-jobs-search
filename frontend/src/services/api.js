import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const jobService = {
  // Search for jobs
  searchJobs: async (searchParams) => {
    const response = await api.post('/jobs/search', searchParams);
    return response.data;
  },

  // Get all jobs with filters
  getJobs: async (filters = {}) => {
    const response = await api.get('/jobs', { params: filters });
    return response.data;
  },

  // Get single job
  getJobById: async (id) => {
    const response = await api.get(`/jobs/${id}`);
    return response.data;
  },

  // Toggle favorite
  toggleFavorite: async (id) => {
    const response = await api.put(`/jobs/${id}/favorite`);
    return response.data;
  },

  // Mark as applied
  markAsApplied: async (id, notes = '') => {
    const response = await api.put(`/jobs/${id}/apply`, { notes });
    return response.data;
  },

  // Get statistics
  getStats: async () => {
    const response = await api.get('/jobs/stats');
    return response.data;
  },

  // Export jobs
  exportJobs: async (filters = {}, format = 'json') => {
    const response = await api.post('/jobs/export', { filters, format });
    return response.data;
  },
};

export default api;
