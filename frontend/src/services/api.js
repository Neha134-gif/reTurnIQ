export const API_BASE =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function getToken() {
  return localStorage.getItem("returniq_token");
}

export function saveSession(token, user) {
  localStorage.setItem("returniq_token", token);
  localStorage.setItem("returniq_user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("returniq_token");
  localStorage.removeItem("returniq_user");
}

export async function authFetch(path, options = {}) {
  const token = getToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearSession();
    window.location.href = "/login";
    throw new Error("Session expired. Please log in again.");
  }

  return response;
}