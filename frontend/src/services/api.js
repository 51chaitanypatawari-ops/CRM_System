import axios from 'axios';

// Get the base API URL from Vite environment variables or fallback to local port 8000
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Create a configured Axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Axios response interceptor for easy error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Standardize error message extraction
    const message = error.response?.data?.detail || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export const ticketService = {
  /**
   * Fetch tickets with optional filters (search, status)
   */
  getTickets: async (filters = {}) => {
    const response = await apiClient.get('/tickets', { params: filters });
    return response.data;
  },

  /**
   * Fetch a single ticket by its human-readable ID
   */
  getTicket: async (ticketId) => {
    const response = await apiClient.get(`/tickets/${ticketId}`);
    return response.data;
  },

  /**
   * Submit a new customer support ticket
   */
  createTicket: async (ticketData) => {
    const response = await apiClient.post('/tickets', ticketData);
    return response.data;
  },

  /**
   * Update status and/or append internal notes to a ticket
   */
  updateTicket: async (ticketId, updateData) => {
    const response = await apiClient.put(`/tickets/${ticketId}`, updateData);
    return response.data;
  },
};

export default apiClient;
