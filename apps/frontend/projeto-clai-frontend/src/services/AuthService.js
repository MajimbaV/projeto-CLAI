import axios from 'axios';
import { tokenService, parseValidUserFromToken } from '../utils/token';

const BASE_URL = import.meta.env.VITE_API_URL

export const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  REFRESH: '/auth/refresh',
  LOGOUT: '/auth/logout',
  ME: '/me',
};

// Instância isolada sem interceptors de retry para evitar loops infinitos
const authClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshPromise = null;

export const authService = {

  isAuthRoute(url = '') {
    const excludedRoutes = [
      AUTH_ENDPOINTS.LOGIN,
      AUTH_ENDPOINTS.REFRESH,
      AUTH_ENDPOINTS.LOGOUT,
    ];
    return excludedRoutes.some((route) => url.includes(route));
  },

  async login({ email, senha, password }) {
    const { data } = await authClient.post(AUTH_ENDPOINTS.LOGIN, {
      email: email?.trim(),
      senha: senha ?? password,
    });

    const accessToken = data?.accessToken;
    if (!accessToken || !parseValidUserFromToken(accessToken)) {
      throw new Error('INVALID_TOKEN_PAYLOAD');
    }

    tokenService.set(accessToken);
    return accessToken;
  },

  async refresh() {
    if (refreshPromise) {
      return refreshPromise;
    }

    refreshPromise = authClient
      .post(AUTH_ENDPOINTS.REFRESH)
      .then(({ data }) => {
        const newAccessToken = data?.accessToken;

        if (!newAccessToken || !parseValidUserFromToken(newAccessToken)) {
          throw new Error('INVALID_REFRESH_PAYLOAD');
        }

        tokenService.set(newAccessToken);
        window.dispatchEvent(
          new CustomEvent('auth:token-refreshed', { detail: newAccessToken })
        );

        return newAccessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });

    return refreshPromise;
  },

  async logout() {
    try {
      await authClient.post(AUTH_ENDPOINTS.LOGOUT);
    } catch {
      // Silencia erros para garantir que a limpeza local sempre ocorra
    } finally {
      tokenService.clear();
    }
  },
};