# FuturistCards

**English** · [Français](README.fr.md) · [עברית](README.he.md)

[![CI](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml)

Digital business cards designed in a live 3D studio, shared by link or QR code, and saved to a phone's contacts in one tap.

**Live demo:** https://futuristcards-web.onrender.com (static site, always on). Open **Studio**, design a card and press **Publish**: no sign-up needed.
**API:** https://futuristcards.onrender.com/api/health (free server: the first call can take up to a minute)

## Why I built it

It was my final project for the HackerU Full Stack course (September 2025 to January 2026). In December 2026 it was audited and rebuilt as version 2, because the first API had serious security problems: a shared demo account anyone could delete, and missing ownership checks.

## Main features

- **3D studio**: six card materials, accent colour, typefaces and layouts, with a live preview that tilts towards the pointer and flips to show the QR code.
- **Sharing**: an unguessable link per card, a QR code (SVG download), a vCard file, PNG export and the phone's share sheet.
- **Demo without sign-up**: each visitor gets a private sandbox, deleted after 24 hours by a MongoDB TTL index.
- **Accounts**: dashboard to edit, duplicate and delete cards, visibility settings, a view counter.
- Works while the free API sleeps: sample cards ship with the app, and drafts are saved on the device.
- English, French and Hebrew (right to left), keyboard and screen-reader friendly.

## Stack

React 19, Vite, React Router 7, Tailwind CSS, Framer Motion, Zustand · Node.js 22, Express 4, Mongoose 8, Joi, JWT, bcrypt, Helmet, express-rate-limit · MongoDB Atlas · Jest + Supertest, Vitest, Playwright · GitHub Actions, Render.

## How it works

- The card is HTML, not WebGL: the text stays sharp and selectable. The depth comes from CSS perspective and spring-driven rotation.
- Validation lives in one place on each side: Joi on the API, which drops unknown fields, and the same rules in `frontend/src/lib/validate.js`.
- `npm run build:static` writes a page for each known route and a `404.html` that boots the app for any other path.

## Run it locally

```bash
cd backend && npm ci && cp .env.example .env   # MONGODB_URI, JWT_SECRET (32+ characters), CLIENT_URL
npm run dev                                     # http://localhost:5001
cd ../frontend && npm ci
npm run dev                                     # http://localhost:5173
```

## Tests

```bash
cd backend && npm test             # API; the database tests need MONGODB_TEST_URI (CI starts MongoDB)
cd frontend && npm run test:unit
npm run test:e2e                   # Playwright
```

## Known limitations

- No password reset or e-mail verification yet.
- Photos are linked by URL, not uploaded.
- The free API server sleeps when idle.

## How I worked

Version 1 was my HackerU final project. Version 2 was rebuilt with AI coding assistants (Claude) after a security audit. I review, test and deploy every change.

© Shay Acoca.
