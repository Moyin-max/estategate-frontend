// One place for settings that change between computers and the live site.
// API_BASE_URL: the live backend on Render. No slash at the end.
//   (For a backend running on your own computer, use "http://localhost:5000".)
// ROLE_GUARD: true  = pages only open for the right logged-in role (use this for the real site).
//             false = pages open without logging in (only for quick demos with sample data).
const EG_CONFIG = {
  API_BASE_URL: "https://estate-visistor-access-management-system.onrender.com",
  ROLE_GUARD: true
};
