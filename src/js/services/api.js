// Sends requests to the backend and adds the login token automatically.
// The backend address comes from src/js/config.js (EG_CONFIG).
// If a page does not load config.js, it falls back to the local server.

const API_BASE_URL =
  typeof EG_CONFIG !== "undefined" && EG_CONFIG.API_BASE_URL
    ? String(EG_CONFIG.API_BASE_URL).replace(/\/$/, "")
    : "http://localhost:5000";

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("estategate_token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    throw new Error("We could not reach the server. Check your internet and try again.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const failure = new Error(data.message || data.error || "Something went wrong. Please try again.");
    failure.status = response.status;
    throw failure;
  }

  return data;
}
