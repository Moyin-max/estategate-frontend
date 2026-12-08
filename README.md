# EstateGate (frontend)

EstateGate replaces paper gate logbooks with a digital visitor system for gated estates.
Residents make visitor passes (code + QR), guards check them at the gate, and estate
admins see who came in and when.

- **Live site:** https://moyin-max.github.io/estategate-frontend/
- **Backend (Render):** https://estate-visistor-access-management-system.onrender.com
  (API docs: `/api-docs`). The free plan sleeps, so the first request can take up to a minute.

Built with plain HTML, CSS and JavaScript. No build step.

## Who uses what

| Role | Pages | Log in goes to |
| --- | --- | --- |
| Resident | `src/pages/resident/` - Home, New visitor pass, My passes, pass details, Walk-in requests, My profile | Home |
| Guard | `src/pages/guard/` - Scan visitor, Visitors inside, Log exit | Scan visitor |
| Estate admin | `src/pages/admin/` - Home, Visit history, Visit details, Visitors inside, Blocked visitors, Estate setup, Activity log, Help and support, My profile | Home |
| Super admin | `src/pages/super-admin/` - Platform overview, Estates (create, copy estate code, suspend), My profile | Platform overview |
| Everyone | `src/pages/auth/` - Log in, Sign up, Welcome, Reset password, New password, Change password | - |
| Resident | `src/pages/resident/` - My passes, New visitor pass, QR pass, Walk-in requests, My profile | My passes |
| Guard | `src/pages/guard/` - Scan visitor, Visitors inside, Log exit | Scan visitor |
| Estate admin / Super admin | `src/pages/admin/` - Home, Visit history, Visit details, Visitors inside, Blocked visitors, Estate setup, Activity log, Help and support, My profile | Home |
| Everyone | `src/pages/auth/` - Log in, Sign up, Welcome, Reset password, New password | - |

After logging in, everyone sees a Welcome page, then their own dashboard. Each folder only
opens for its own role (`src/js/services/role-guard.js`).

## Run it on your computer

1. Open the project in VS Code and install the **Live Server** extension.
2. Right-click `index.html` and choose **Open with Live Server**.
3. The backend address is set in `src/js/config.js`.

## Folder map

```
index.html            opens the log in page
pages.html            list of every page (handy for checking)
src/css/              style.css (shared) + one CSS file per page group
src/js/config.js      backend address and settings
src/js/services/      auth-api.js (sign up, log in, reset), role-guard.js, api.js, auth.js
src/js/services/data.js   resident and guard calls to the backend
src/js/store.js       sample data for the resident and guard demo flow
src/pages/            the pages, grouped by role
```

## Log in and sign up

- Log in with a phone number, email or guard username plus password.
- Residents sign up with their estate, house number, email and password. The house must
  already be added by the estate admin.
- Estate admins sign up with an estate code. Guards are created by the admin in
  Estate setup (Guards tab).
- Forgot password: we email a link that opens `new-password.html?token=...`.

## Connected to the backend

- Sign up (resident and estate admin), log in, forgot / reset password, change password
- Profile (resident) and the logged-in name on every page
- Resident: Home summary, My passes, New visitor pass (code + QR), pass details (remind, cancel,
  exit pass), Walk-in requests (approve / refuse)
- Guard: Scan visitor (code or QR, confirm entry), Visitors inside, Log exit (exit pass, sign out)
- Estate admin: profile, Visitors inside, Estate setup lists and add forms (houses, residents, guards), Home numbers
- Super admin: Platform overview, Estates (list, create, suspend / activate), profile

## Still using sample data (not connected yet)

Admin Visit history, Blocked visitors, Activity log, visitor search and the
Rules tab. The guard walk-in form sends a request, but the guard page cannot yet show the
resident's answer. These need more backend endpoints or response details.
Sign up, log in, forgot / reset password, and the Estate setup lists (houses, residents,
guards) with their add forms.

## Still using sample data (not connected yet)

Resident passes and walk-in requests, the guard Scan visitor / Visitors inside / Log exit
flow, admin Visitors inside, Visit history, Blocked visitors, Home numbers and search,
Activity log, profile saving, Help and support reports, and the Rules tab.
These need backend endpoints or response details first.

## Team workflow

Work on your own branch (`feature/short-name`, no spaces), open a pull request, and the lead
reviews and merges. Do not push straight to `main`.
