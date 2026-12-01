import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { AuthContext } from './AuthContext';
import api from '../services/api';
import { authService, AUTH_ENDPOINTS } from '../services/AuthService';
import { tokenService, parseValidUserFromToken } from '../utils/token';

const DEFAULT_AUTHENTICATED_ROUTE = '/';

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(() => tokenService.get());
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const isLoggingOutRef = useRef(false);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const normalizeUserData = useCallback((meData, jwtClaims) => {
    const rawRoles = meData?.roles ?? jwtClaims?.roles ?? [];

    return {
      id: meData?.id ?? jwtClaims?.sub,
      sub: meData?.id ?? jwtClaims?.sub,
      email: meData?.usuarioEmail ?? null,
      name: meData?.usuarioNome ?? null,
      usuarioEmail: meData?.usuarioEmail ?? null,
      usuarioNome: meData?.usuarioNome ?? null,
      statusAtivo: Boolean(meData?.statusAtivo),
      roles: Array.isArray(rawRoles) ? rawRoles : [],
    };
  }, []);

  const hydrateSession = useCallback(
    async (token) => {
      const jwtClaims = parseValidUserFromToken(token);
      if (!jwtClaims) {
        tokenService.clear();
        setAccessToken(null);
        setUser(null);
        return false;
      }

      tokenService.set(token);
      setAccessToken(token);

      const { data: meData } = await api.get(AUTH_ENDPOINTS.ME, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (meData?.statusAtivo === false) {
        throw new Error('USER_INACTIVE');
      }

      const normalizedUser = normalizeUserData(meData, jwtClaims);
      setUser(normalizedUser);
      return true;
    },
    [normalizeUserData]
  );

  const clearLocalSessionAndRedirect = useCallback(() => {
    tokenService.clear();
    setAccessToken(null);
    setUser(null);
    queryClient.clear();

    if (location.pathname !== '/login') {
      navigate('/login', { replace: true });
    }
  }, [queryClient, navigate, location.pathname]);

  const logout = useCallback(async () => {
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;

    try {
      await authService.logout();
    } finally {
      clearLocalSessionAndRedirect();
      isLoggingOutRef.current = false;
    }
  }, [clearLocalSessionAndRedirect]);

  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      const storedToken = tokenService.get();

      try {
        if (storedToken && parseValidUserFromToken(storedToken)) {
          await hydrateSession(storedToken);
          return;
        }

        const newToken = await authService.refresh();
        if (isMounted) {
          await hydrateSession(newToken);
        }
      } catch {
        if (isMounted) {
          tokenService.clear();
          setAccessToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
    };
  }, [hydrateSession]);

  useEffect(() => {
    const handleTokenRefreshed = (event) => {
      const newToken = event.detail;
      tokenService.set(newToken);
      setAccessToken(newToken);
    };

    const handleForceLogout = () => {
      logout();
    };

    window.addEventListener('auth:token-refreshed', handleTokenRefreshed);
    window.addEventListener('auth:force-logout', handleForceLogout);

    return () => {
      window.removeEventListener('auth:token-refreshed', handleTokenRefreshed);
      window.removeEventListener('auth:force-logout', handleForceLogout);
    };
  }, [logout]);

  const login = useCallback(
    async (credentials) => {
      try {
        const token = await authService.login(credentials);
        const isSessionValid = await hydrateSession(token);

        if (!isSessionValid) {
          throw new Error('INVALID_TOKEN_PAYLOAD');
        }

        const from =
          location.state?.from?.pathname &&
          location.state.from.pathname !== '/login'
            ? `${location.state.from.pathname}${location.state.from.search || ''}`
            : DEFAULT_AUTHENTICATED_ROUTE;

        navigate(from, { replace: true });
      } catch (error) {
        tokenService.clear();
        setAccessToken(null);
        setUser(null);

        if (error.message === 'USER_INACTIVE') {
          throw new Error(
            'Sua conta está inativa. Entre em contato com o administrador.',
            { cause: error }
          );
        }

        if (!error.response) {
          throw new Error(
            'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
            { cause: error }
          );
        }

        if (error.response.status === 401 || error.response.status === 400) {
          throw new Error('E-mail ou senha inválidos.', { cause: error });
        }

        throw new Error(
          'Ocorreu um erro inesperado ao realizar o login. Tente novamente.',
          { cause: error }
        );
      }
    },
    [hydrateSession, location.state, navigate]
  );

  const refreshUser = useCallback(async () => {
    const currentToken = tokenService.get();
    if (!currentToken) return null;

    const jwtClaims = parseValidUserFromToken(currentToken);
    const { data: meData } = await api.get(AUTH_ENDPOINTS.ME);
    const normalizedUser = normalizeUserData(meData, jwtClaims);
    setUser(normalizedUser);
    return normalizedUser;
  }, [normalizeUserData]);

  const hasRole = useCallback(
    (requiredRole) => {
      if (!user?.roles) return false;
      if (Array.isArray(requiredRole)) {
        return requiredRole.some((role) => user.roles.includes(role));
      }
      return user.roles.includes(requiredRole);
    },
    [user]
  );

  const value = {
    accessToken,
    user,
    roles: user?.roles || [],
    isAuthenticated: Boolean(user && accessToken),
    isInitializing,
    login,
    logout,
    refreshUser,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}