# Changelog

## 2.0.0 — December 2026 (branch `improvement/portfolio-2026`)

### Security
- Registration no longer reads `role`; there is no way to create an administrator through the API.
- Removed the mock users accepted by `/login` (including `admin@futuristcards.com` / `admin123`).
- Removed the shared demo accounts whose password was in the source; each visitor now gets a private sandbox deleted after 24 hours.
- Profile updates can no longer store a plain-text password.
- CORS limited to the origins in `CLIENT_URL` (version 1 accepted any `*.vercel.app` site).
- JWT verification pinned to HS256; production refuses to start without a strong `JWT_SECRET`.
- Joi validation with unknown fields stripped, http(s)-only links, operator-key stripping, rate limits, JSON errors without internal details.
- MongoDB Atlas password removed from `render.yaml` and the deployment notes (it must still be rotated).

### API
- Rewritten: `app.js` / `server.js` split, `/api/health`, 503 while the database is down.
- Cards with templates, theme, profile, contact, socials, visibility, view counter and unguessable slugs in the new `cards_v2` collection; version 1 data untouched.
- Curated gallery seeded on start; demo endpoint accepts the card designed before publishing.
- Version 1 accounts migrate their password hash on first login.

### Web
- New front end: 3D card studio, six materials, public card page, gallery, dashboard, sign-in.
- QR code, vCard, PNG export, copy link and native share.
- Offline mode: bundled gallery and device drafts.
- English, French and Hebrew (RTL).
- Removed invented content from version 1 (statistics, 5.0 rating, simulated admin analytics).

### Tooling
- Jest + Supertest, Vitest, Playwright; GitHub Actions with a MongoDB service.
- `npm run build:static` for static hosting; `render.yaml` without secrets; `frontend/vercel.json`.
- Removed 11 outdated status reports from the repository root.

## 1.x — September 2025 to January 2026
HackerU Full Stack project: Express/MongoDB API and React 18 app (173 commits on `final-production`).
