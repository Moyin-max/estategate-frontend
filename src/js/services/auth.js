// Log in and log out for pages that import this file as a module.
// (Sign up and password reset are handled by services/auth-api.js.)

import { apiRequest } from "./api.js";

// LOGIN: "identifier" can be a phone number, an email or a guard username
export async function login(identifier, password) {
  const data = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      phoneNumber: identifier,
      password,
    }),
  });

  const token =
    data.token ||
    data.accessToken ||
    data.data?.token ||
    data.data?.accessToken;

  const user = data.user || data.data?.user;

  if (token) {
    localStorage.setItem("estategate_token", token);
  }
  if (user) {
    localStorage.setItem("estategate_user", JSON.stringify(user));
  }

  return data;
}

export function getToken() {
  return localStorage.getItem("estategate_token");
}

// LOGOUT
export function logout() {
  localStorage.removeItem("estategate_token");
  localStorage.removeItem("estategate_user");
}
