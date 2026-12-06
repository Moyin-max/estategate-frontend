// Keeps each portal for its own role, and shows the logged-in person's name.
//   src/pages/admin/     -> ADMIN, SUPER_ADMIN
//   src/pages/guard/     -> GUARD
//   src/pages/resident/  -> RESIDENT
// Add this one line inside <head> of each of those pages (after config.js):
//   <script src="../../js/services/role-guard.js"></script>

(function () {
  var TOKEN_KEY = "estategate_token";
  var USER_KEY = "estategate_user";
  var KEYS = [TOKEN_KEY, USER_KEY, "estategate_estate", "estategate_must_reset"];

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (error) { return null; }
  }

  function clearSession() {
    KEYS.forEach(function (k) {
      try { localStorage.removeItem(k); } catch (error) { /* ignore */ }
    });
  }

  function roleOf(user) {
    return String((user && user.role) || "").toUpperCase();
  }

  // Which page is the home page for each role (paths work from any folder inside src/pages)
  function homeFor(role) {
    if (role === "ADMIN" || role === "SUPER_ADMIN") return "../admin/home.html";
    if (role === "GUARD") return "../guard/scan-visitor.html";
    if (role === "RESIDENT") return "../resident/dashboard.html";
    return "../auth/login.html";
  }

  function allowedRoles() {
    var path = window.location.pathname;
    if (path.indexOf("/pages/admin/") !== -1) return ["ADMIN", "SUPER_ADMIN"];
    if (path.indexOf("/pages/guard/") !== -1) return ["GUARD"];
    if (path.indexOf("/pages/resident/") !== -1) return ["RESIDENT"];
    return null; // login, sign up and other open pages
  }

  function leave(url) {
    document.documentElement.style.display = "none"; // do not flash the wrong page
    window.location.replace(url);
  }

  // Log out links clear the saved login
  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a") : null;
    if (!link) return;
    var href = link.getAttribute("href") || "";
    if (/Log out/i.test(link.textContent) && href.indexOf("login.html") !== -1) clearSession();
  });

  var allowed = allowedRoles();
  if (!allowed) return;
  if (typeof EG_CONFIG !== "undefined" && EG_CONFIG.ROLE_GUARD === false) return;

  var token = null;
  try { token = localStorage.getItem(TOKEN_KEY); } catch (error) { token = null; }
  var user = read(USER_KEY);

  if (!token || !user) {
    leave("../auth/login.html");
    return;
  }

  var role = roleOf(user);
  if (allowed.indexOf(role) === -1) {
    if (homeFor(role) === "../auth/login.html") clearSession();
    leave(homeFor(role));
    return;
  }

  // Put the real name where the sample names were
  function showName(u) {
    var name = u && (u.fullName || u.name);
    if (!name) return;
    var selectors = [
      "[data-user-name]", ".user-box strong", ".profile-box .profile-name",
      ".account strong", "#user-name", "#nav-name", "#profile-name", "#greeting-name"
    ];
    var nodes = document.querySelectorAll(selectors.join(","));
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = name;
  }

  // Ask the backend who this token belongs to (quietly, in the background)
  function checkWithBackend() {
    if (typeof EG_CONFIG === "undefined" || !EG_CONFIG.API_BASE_URL) return;
    var base = String(EG_CONFIG.API_BASE_URL).replace(/\/$/, "");

    fetch(base + "/api/auth/me", { headers: { Authorization: "Bearer " + token } })
      .then(function (response) {
        if (response.status === 401) {
          clearSession();
          leave("../auth/login.html");
          return null;
        }
        return response.ok ? response.json() : null;
      })
      .then(function (data) {
        if (!data) return;
        var fresh = data.user || data.data || data;
        if (!fresh || !fresh.role || !(fresh.fullName || fresh.name)) return;
        try { localStorage.setItem(USER_KEY, JSON.stringify(fresh)); } catch (error) { /* ignore */ }
        if (allowed.indexOf(roleOf(fresh)) === -1) {
          leave(homeFor(roleOf(fresh)));
          return;
        }
        showName(fresh);
      })
      .catch(function () { /* offline or server asleep: keep using the saved login */ });
  }

  function start() {
    showName(user);
    document.body.setAttribute("data-role", role);
    checkWithBackend();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
