import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data: any) => apiClient.post('/auth/register', data),
  login: (data: any) => apiClient.post('/auth/login', data),
};

// Lead endpoints
export const leadAPI = {
  getLeads: (params?: any) => apiClient.get('/leads', { params }),
  getLead: (id: string) => apiClient.get(`/leads/${id}`),
  createLead: (data: any) => apiClient.post('/leads', data),
  updateLead: (id: string, data: any) => apiClient.put(`/leads/${id}`, data),
  deleteLead: (id: string) => apiClient.delete(`/leads/${id}`),
  assignLead: (id: string, agentId: string) =>
    apiClient.post(`/leads/${id}/assign`, { agentId }),
};

// Follow-up endpoints
export const followUpAPI = {
  getFollowUps: (params?: any) => apiClient.get('/followups', { params }),
  createFollowUp: (data: any) => apiClient.post('/followups', data),
  completeFollowUp: (id: string) => apiClient.patch(`/followups/${id}/complete`),
};

// Analytics endpoints
export const analyticsAPI = {
  getDashboardStats: () => apiClient.get('/analytics/dashboard'),
};

export default apiClient;
