// Talks to the backend: sign up, log in, password reset, and logged-in requests.
// Needs config.js to be loaded first.

const EGAuth = (function () {
  const TOKEN_KEY = "estategate_token";
  const USER_KEY = "estategate_user";
  const ESTATE_KEY = "estategate_estate";
  const MUST_RESET_KEY = "estategate_must_reset";
  const SLOW_AFTER_MS = 6000;

  let slowHandler = null;

  function baseUrl() {
    const base = String(EG_CONFIG.API_BASE_URL || "").replace(/\/$/, "");
    if (!base || base.indexOf("REPLACE") !== -1) {
      throw new Error("The backend address has not been set yet. Add it in src/js/config.js.");
    }
    return base;
  }

  // The free server sleeps when nobody uses it. The first request can take up to a minute.
  function setSlowHandler(fn) {
    slowHandler = fn;
  }

  function wakeServer() {
    try {
      fetch(baseUrl() + "/health", { mode: "no-cors" }).catch(function () {});
    } catch (error) { /* ignore */ }
  }

  async function request(path, options) {
    const base = baseUrl();

    const timer = setTimeout(function () {
      if (slowHandler) slowHandler();
    }, SLOW_AFTER_MS);

    let response;
    try {
      response = await fetch(base + path, Object.assign({}, options, {
        headers: Object.assign({ "Content-Type": "application/json" }, options && options.headers)
      }));
    } catch (error) {
      clearTimeout(timer);
      throw new Error("We could not reach the server. Check your internet and try again.");
    }
    clearTimeout(timer);

    let data = null;
    try {
      data = await response.json();
    } catch (error) {
      data = null;
    }

    if (!response.ok) {
      const failure = new Error((data && (data.message || data.error)) || "Something went wrong. Please try again.");
      failure.status = response.status;
      failure.data = data;
      throw failure;
    }
    return data;
  }

  function post(path, body) {
    return request(path, { method: "POST", body: JSON.stringify(body) });
  }

  // ----- Sign up -----
  function getEstates() {
    return request("/api/auth/estates", { method: "GET" });
  }

  function registerResident(fields) {
    return post("/api/auth/register/resident", {
      fullName: fields.fullName,
      phoneNumber: fields.phoneNumber,
      email: fields.email,
      estateCode: fields.estateCode,
      houseNumber: fields.houseNumber,
      password: fields.password
    });
  }

  function registerAdmin(fields) {
    return post("/api/auth/register/admin", {
      fullName: fields.fullName,
      phoneNumber: fields.phoneNumber,
      email: fields.email,
      estateCode: fields.estateCode,
      password: fields.password
    });
  }

  // ----- Log in -----
  // The "phoneNumber" field accepts a phone number, an email or a guard username.
  async function login(identifier, password) {
    const data = await post("/api/auth/login", { identifier: identifier, phoneNumber: identifier, password: password });
    const data = await post("/api/auth/login", { phoneNumber: identifier, password: password });
    logout();            // forget any earlier login (another role, another person)
    saveSession(data);
    return data;
  }

  // ----- Password reset -----
  function forgotPassword(email) {
    return post("/api/auth/forgot-password", { email: email });
  }

  function verifyResetToken(token) {
    return post("/api/auth/otp/verify", { token: token });
  }

  function resetPassword(token, newPassword, confirmPassword) {
    return post("/api/auth/reset-password", {
      token: token,
      newPassword: newPassword,
      confirmPassword: confirmPassword
    });
  }

  // ----- Logged-in account -----
  function changePassword(currentPassword, newPassword) {
    return api("/api/auth/change-password", {
      method: "PATCH",
      body: { currentPassword: currentPassword, newPassword: newPassword }
    });
  }

  async function updateProfile(fields) {
    const data = await api("/api/auth/me", { method: "PATCH", body: fields });
    const fresh = (data && (data.user || data.data)) || null;
    if (fresh && fresh.role) {
      try { localStorage.setItem(USER_KEY, JSON.stringify(Object.assign({}, getUser(), fresh))); } catch (error) { /* ignore */ }
    }
    return data;
  }

  // ----- Session -----
  // Login response: { message, token, mustResetPassword, estate: {id,name,estateCode}, user: {..., role} }
  function saveSession(data) {
    if (!data) return;
    try {
      if (data.token) localStorage.setItem(TOKEN_KEY, data.token);
      if (data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      if (data.estate) localStorage.setItem(ESTATE_KEY, JSON.stringify(data.estate));
      localStorage.setItem(MUST_RESET_KEY, data.mustResetPassword ? "true" : "false");
    } catch (error) {
      // Storage not available
    }
  }

  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (error) { return null; }
  }

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY); } catch (error) { return null; }
  }
  function getUser() { return readJson(USER_KEY); }
  function getEstate() { return readJson(ESTATE_KEY); }
  function mustResetPassword() {
    try { return localStorage.getItem(MUST_RESET_KEY) === "true"; } catch (error) { return false; }
  }

  function logout() {
    try {
      [TOKEN_KEY, USER_KEY, ESTATE_KEY, MUST_RESET_KEY].forEach(function (k) { localStorage.removeItem(k); });
    } catch (error) { /* ignore */ }
  }

  // Requests that need a logged-in user (adds the token).
  // options: { method: "GET" | "POST" | ..., body: { ... } }
  async function api(path, options) {
    const opts = options || {};
    const token = getToken();
    if (!token) {
      const error = new Error("Please log in first.");
      error.status = 401;
      throw error;
    }
    try {
      return await request(path, {
        method: opts.method || "GET",
        headers: { Authorization: "Bearer " + token },
        body: opts.body ? JSON.stringify(opts.body) : undefined
      });
    } catch (error) {
      if (error.status === 401) logout();
      throw error;
    }
  }

  // Where to send someone after they log in (path is from the auth pages folder)
  function pageForRole(role) {
    switch (String(role || "").toUpperCase()) {
      case "SUPER_ADMIN":
      case "ADMIN":
        return "../admin/home.html";
      case "GUARD":
        return "../guard/scan-visitor.html";
      default:
        return "../resident/dashboard.html";
    }
  }

  return {
    setSlowHandler, wakeServer,
    getEstates, registerResident, registerAdmin, login,
    forgotPassword, verifyResetToken, resetPassword, changePassword, updateProfile,
    getToken, getUser, getEstate, mustResetPassword, logout, api, pageForRole
  };
})();
