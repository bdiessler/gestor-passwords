import axios, { AxiosResponse } from 'axios';
import {
  User,
  Category,
  PasswordEntry,
  PasswordEntryCreate,
  PasswordEntryList,
  CategoryCreate,
  UserRegister,
  LoginCredentials,
  AuthResponse,
} from '@/types';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/api/token/refresh/`, {
            refresh: refreshToken,
          });
          
          const { access } = response.data;
          localStorage.setItem('access_token', access);
          
          originalRequest.headers.Authorization = `Bearer ${access}`;
          return api(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      } else {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await axios.post(`${API_BASE_URL}/api/token/`, credentials);
    const { access, refresh } = response.data;
    
    // Since Django JWT doesn't return user info, we need to fetch it separately
    const userResponse = await axios.get(`${API_BASE_URL}/api/auth/user/`, {
      headers: { Authorization: `Bearer ${access}` }
    });
    
    return {
      access,
      refresh,
      user: userResponse.data,
    };
  },

  register: async (userData: UserRegister): Promise<User> => {
    const response: AxiosResponse<User> = await api.post('/api/register/', userData);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },

  getCurrentUser: async (): Promise<User> => {
    const response: AxiosResponse<User> = await api.get('/api/auth/user/');
    return response.data;
  },
};

export const passwordsApi = {
  getAll: async (search?: string, categoria?: number): Promise<PasswordEntryList[]> => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (categoria) params.append('categoria', categoria.toString());
    
    const response: AxiosResponse<PasswordEntryList[]> = await api.get(`/api/credenciales/?${params}`);
    return response.data;
  },

  getById: async (id: number): Promise<PasswordEntry> => {
    const response: AxiosResponse<PasswordEntry> = await api.get(`/api/credenciales/${id}/`);
    return response.data;
  },

  create: async (data: PasswordEntryCreate): Promise<PasswordEntry> => {
    const response: AxiosResponse<PasswordEntry> = await api.post('/api/credenciales/', data);
    return response.data;
  },

  update: async (id: number, data: PasswordEntryCreate): Promise<PasswordEntry> => {
    const response: AxiosResponse<PasswordEntry> = await api.put(`/api/credenciales/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/credenciales/${id}/`);
  },
};

export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    const response: AxiosResponse<Category[]> = await api.get('/api/categorias/');
    return response.data;
  },

  create: async (data: CategoryCreate): Promise<Category> => {
    const response: AxiosResponse<Category> = await api.post('/api/categorias/', data);
    return response.data;
  },

  update: async (id: number, data: CategoryCreate): Promise<Category> => {
    const response: AxiosResponse<Category> = await api.put(`/api/categorias/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/categorias/${id}/`);
  },
};

export default api;
