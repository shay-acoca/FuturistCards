# FuturistCards

**English** · [Français](README.fr.md) · [עברית](README.he.md)

[![CI](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml)

Digital business cards designed in a live 3D studio, shared by link or QR code, and saved to a phone's contacts in one tap.

<a href="https://futuristcards-web.onrender.com"><img src="docs/screenshot.jpg" alt="FuturistCards home page: 3D business cards floating over a dark background" width="100%"></a>

**[Live demo → futuristcards-web.onrender.com](https://futuristcards-web.onrender.com)** · static site, always on, no sign-up needed

## Overview

This was my final project for the HackerU Full Stack course (September 2025 to January 2026). The brief was a business-card CRUD app. In December 2026 I had it audited: the first API had a shared demo account anyone could delete and missing ownership checks. Version 2 fixes that and turns the cards into something people would actually share.

## Main features

- **Studio**: six card materials, accent colour, typefaces and layouts, with a live preview that tilts towards the pointer and flips to show the QR code.
- **Sharing**: an unguessable link per card, a QR code (SVG download), a vCard file, PNG export and the phone's share sheet.
- **Demo without sign-up**: each visitor gets a private sandbox, deleted after 24 hours.
- **Accounts**: a dashboard to edit, duplicate and delete cards, visibility settings and a view counter.
- **Works offline-first**: sample cards ship with the app and drafts are saved on the device, so the site works while the free API sleeps.
- English, French and Hebrew (right to left), usable with a keyboard and a screen reader.

## Tech stack

<p><img src="https://skillicons.dev/icons?i=js,react,vite,tailwind,nodejs,express,mongodb,jest,vitest,githubactions" alt="JavaScript, React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Jest, Vitest, GitHub Actions" height="40"></p>

| Layer | What is used |
| --- | --- |
| Front end | React 19, Vite, React Router 7, Tailwind CSS, Framer Motion, Zustand, qrcode, html-to-image |
| API | Node.js 22, Express 4, Mongoose 9, Joi, JWT, bcrypt, Helmet, express-rate-limit |
| Database | MongoDB Atlas |
| Tests and hosting | Jest + Supertest, Vitest, Playwright, GitHub Actions, Render |

## How it works

1. **Designing.** The studio edits a card object in a Zustand store and saves it as a draft on the device. The card itself is HTML, not WebGL: CSS perspective and spring animations give the depth, and the text stays sharp and selectable.
2. **Starting the demo.** `POST /api/auth/demo` creates a temporary user. The card the visitor already designed becomes their first card. Both documents get an `expiresAt` date, and a MongoDB TTL index deletes them after 24 hours.
3. **Publishing.** `POST /api/cards` checks the token (`requireUser`), applies a write rate limit, validates the body with Joi (unknown fields are dropped) and saves the card with a unique slug.
4. **Editing.** Every route on `/api/cards/:id` goes through `loadOwnCard`, which only finds a card if it belongs to the signed-in user. Another user's card answers 404.
5. **Sharing.** The public page loads the card by slug and increments its view counter. The vCard and PNG files are built in the browser.

## Architecture

```
frontend/src/
├── pages/        Landing, Studio, Explore, MyCards, PublicCard, Auth
├── components/   CardFace, SpatialCard (3D tilt), CardActions
├── lib/          api client, validation, vCard, PNG export, templates
└── store/        session and drafts (Zustand)
backend/
├── routes/       auth.js, cards.js
├── middleware/   auth, rate limits, sanitising, errors
├── models/       User, Card (with TTL indexes for demo data)
└── lib/          validation schemas, slugs, sample cards
```

Validation rules exist once on each side: Joi in `backend/lib/validation.js`, the same rules in `frontend/src/lib/validate.js`.

## Getting started

```bash
cd backend && npm ci && cp .env.example .env   # MONGODB_URI, JWT_SECRET (32+ characters), CLIENT_URL
npm run dev                                     # http://localhost:5001

cd ../frontend && npm ci
npm run dev                                     # http://localhost:5173
```

## Testing

```bash
cd backend && npm test             # 47 API tests (the database tests need MONGODB_TEST_URI; CI starts MongoDB)
cd frontend && npm run test:unit   # 20 unit tests
cd frontend && npm run test:e2e    # 23 Playwright tests
```

CI runs the three suites, the lint and the build on every push, plus CodeQL.

## Project status

**Working application, version 2, deployed.** Version 1 was my HackerU final project. Version 2 was rebuilt with the help of AI coding assistants after the security audit; I review, test and deploy every change.

Known limits: no password reset or e-mail verification yet, photos are linked by URL rather than uploaded, and the free API server sleeps when idle.

## Live demo

- Site: **https://futuristcards-web.onrender.com** (static site, always on). Open **Studio**, design a card and press **Publish**: no sign-up needed.
- API: https://futuristcards.onrender.com/api/health (the first call can take up to a minute)

© Shay Acoca.
