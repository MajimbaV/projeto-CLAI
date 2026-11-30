import axios from 'axios';
import { tokenService, parseValidUserFromToken } from '../utils/token';

const BASE_URL = import.meta.env.VITE_API_URL;
const AUTH_ROUTES = [
    'auth/login',
    'auth/refresh',
    'auth/logout',
]
const isAuthRoute = (url = '') => {
    return AUTH_ROUTES.some(route => url.includes(route));
}

export const authClient = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    }
})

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

let refreshPromise = null;

export const refreshAccessToken = async () => {
  // Se já existe um refresh em andamento, retorna a mesma Promise
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = authClient
    .post('/auth/refresh')
    .then(({ data }) => {
      const newAccessToken = data?.accessToken;

      if (!newAccessToken || !parseValidUserFromToken(newAccessToken)) {
        throw new Error('Token renovado inválido ou ausente');
      }

      tokenService.set(newAccessToken);
      window.dispatchEvent(
        new CustomEvent('auth:token-refreshed', { detail: newAccessToken })
      );

      return newAccessToken;
    })
    .finally(() => {
      // Libera para futuras renovações após concluir (sucesso ou erro)
      refreshPromise = null;
    });

  return refreshPromise;
};

api.interceptors.request.use(
    (config) => {
        if (isAuthRoute(config.url)) {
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
    if (isAuthRoute(originalRequest.url) || originalRequest._retry) {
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
      
      const newAccessToken = await refreshAccessToken();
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