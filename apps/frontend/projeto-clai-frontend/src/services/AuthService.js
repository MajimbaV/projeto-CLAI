import api from "./api";

export async function login({ email, password }) {
  const response = await api.post(
    "/auth/login",
    { email: email.trim(), senha: password },
    { withCredentials: true },
  );
  return response.data;
}

export async function refreshAccessToken() {
  const response = await api.post("/auth/refresh", null, {
    withCredentials: true,
  });
  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get("/me");
  return response.data;
}

export async function logout() {
  await api.post("/auth/logout", null, { withCredentials: true });
}

export function setAccessToken(accessToken) {
  if (accessToken) {
    api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
    return;
  }

  delete api.defaults.headers.common.Authorization;
}
