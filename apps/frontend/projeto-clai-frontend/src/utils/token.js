const TOKEN_STORAGE_KEY = '@CLAIApp:accessToken';
// Margem de segurança de 10 segundos para considerar o token expirado antes de falhar na rede
const EXPIRATION_BUFFER_SECONDS = 10;

export const tokenService = {
  get: () => localStorage.getItem(TOKEN_STORAGE_KEY),
  set: (token) => {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  },
  clear: () => localStorage.removeItem(TOKEN_STORAGE_KEY),
};

/**
 * Decodifica o payload de um JWT sem depender de bibliotecas externas.
 */
export const decodeJwtPayload = (token) => {
  if (!token || typeof token !== 'string') return null;

  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    // Converte Base64Url para Base64 padrão e decodifica caracteres UTF-8
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

/**
 * Valida estrutura, claims mínimas (sub) e expiração (exp) do access token.
 * Retorna os dados normalizados do usuário ou null se inválido/expirado.
 */
export const parseValidUserFromToken = (token) => {
  const payload = decodeJwtPayload(token);
  if (!payload || !payload.sub) return null;

  if (payload.exp) {
    const nowInSeconds = Math.floor(Date.now() / 1000);
    if (payload.exp <= nowInSeconds + EXPIRATION_BUFFER_SECONDS) {
      return null;
    }
  }

  return {
    id: payload.sub,
    sub: payload.sub,
    roles: Array.isArray(payload.roles)
      ? payload.roles
      : payload.role
        ? [payload.role]
        : [],
    email: payload.email || null,
    name: payload.name || null,
  };
};