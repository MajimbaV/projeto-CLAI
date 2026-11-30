import axios from 'axios';
import { tokenService } from '../utils/token';
import { authService } from './AuthService';

const BASE_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
    headers: {  
        'Content-Type': 'application/json',
    }
})


let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

api.interceptors.request.use(
    (config) => {
        if (authService.isAuthRoute(config.url)) {
            return config;
        }

        if (config._retry) {
            return config;
        }

        const token = tokenService.get();
        if(token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!error.response || error.response.status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }
    if (authService.isAuthRoute(originalRequest.url) || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Se já existe um refresh em andamento, enfileira esta requisição
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((newToken) => {
          originalRequest._retry = true;
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      
      const newAccessToken = await authService.refresh();
      processQueue(null, newAccessToken);

      // Repete a requisição original que disparou o refresh
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);

    } catch (refreshError) {
      // Rejeita todas as requisições que estavam aguardando na fila
      processQueue(refreshError, null);
      window.dispatchEvent(new Event('auth:force-logout'));

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;