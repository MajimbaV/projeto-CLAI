import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AuthContext } from "./AuthContextValue";
import {
  getCurrentUser,
  login,
  logout,
  refreshAccessToken,
  setAccessToken,
} from "../services/AuthService";

const SESSION_EXPIRED_MESSAGE =
  "Sua sessão expirou. Entre novamente para continuar.";
const SESSION_RESTORE_ERROR =
  "Não foi possível verificar sua sessão. Tente novamente mais tarde.";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    let isCurrent = true;

    async function restoreSession() {
      try {
        const tokenResponse = await refreshAccessToken();
        if (!isCurrent) return;

        setAccessToken(tokenResponse.accessToken);
        const user = await getCurrentUser();
        if (!isCurrent) return;

        setSession({
          token: tokenResponse.accessToken,
          expiresIn: tokenResponse.expiresIn,
          user,
        });
      } catch (error) {
        if (!isCurrent) return;

        setAccessToken(null);
        if (error?.response?.status !== 401) {
          setAuthError(SESSION_RESTORE_ERROR);
        }
      } finally {
        if (isCurrent) setIsRestoring(false);
      }
    }

    restoreSession();
    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    if (!session) return undefined;

    let isCurrent = true;
    const refreshDelay = Math.max((session.expiresIn - 60) * 1000, 0);
    const timeoutId = window.setTimeout(async () => {
      try {
        const tokenResponse = await refreshAccessToken();
        if (!isCurrent) return;

        setAccessToken(tokenResponse.accessToken);
        setSession((current) =>
          current
            ? {
                ...current,
                token: tokenResponse.accessToken,
                expiresIn: tokenResponse.expiresIn,
              }
            : current,
        );
      } catch (error) {
        if (!isCurrent) return;

        setAccessToken(null);
        setSession(null);
        setAuthError(
          error?.response?.status === 401
            ? SESSION_EXPIRED_MESSAGE
            : SESSION_RESTORE_ERROR,
        );
      }
    }, refreshDelay);

    return () => {
      isCurrent = false;
      window.clearTimeout(timeoutId);
    };
  }, [session]);

  const signIn = useCallback(async (credentials) => {
    setAuthError(null);
    const tokenResponse = await login(credentials);
    setAccessToken(tokenResponse.accessToken);

    try {
      const user = await getCurrentUser();
      setSession({
        token: tokenResponse.accessToken,
        expiresIn: tokenResponse.expiresIn,
        user,
      });
    } catch (error) {
      setAccessToken(null);
      throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } finally {
      setAccessToken(null);
      setSession(null);
    }
  }, []);

  const value = useMemo(() => ({
    isAuthenticated: session !== null,
    isRestoring,
    authError,
    user: session?.user ?? null,
    token: session?.token ?? null,
    signIn,
    signOut,
  }), [session, isRestoring, authError, signIn, signOut]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
