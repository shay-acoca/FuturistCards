# FuturistCards

Digital business cards designed in a live 3D studio, shared by link or QR code, and saved to a phone's contacts in one tap. Visitors can try everything without creating an account.

![Landing page](docs/screenshots/landing.jpg)

## Live Demo

| | URL | Notes |
|---|---|---|
| Web app | https://futuristcards-web.onrender.com | Render static site (not deployed yet from this branch, see [Deployment](#deployment)) |
| API | https://futuristcards.onrender.com/api/health | Render free plan: the first request after a pause can take 30–60 s |

No sign-up needed: open **Studio**, design a card and press **Publish**. The app creates a private demo sandbox (a temporary user plus your card) that MongoDB deletes after 24 hours.

## Screenshots

Captured from the production build (`npm run build`) with the API replaced by the test mock, December 2026.

| Studio | Public card |
|---|---|
| ![Studio](docs/screenshots/studio.jpg) | ![Public card](docs/screenshots/public-card.jpg) |
| **Gallery** | **Hebrew (right-to-left)** |
| ![Gallery](docs/screenshots/gallery.jpg) | ![Studio in Hebrew](docs/screenshots/studio-hebrew.jpg) |

Mobile: [landing](docs/screenshots/landing-mobile.jpg) · [studio](docs/screenshots/studio-mobile.jpg)

## Project Overview

FuturistCards started as my final project for the HackerU Full Stack course (173 commits, September 2025 to January 2026). In December 2026 it was audited and rebuilt as version 2: the original API had critical security flaws and the hosted front end showed a blank page. The full story, with what was AI-assisted, is in [docs/INTERVIEW_GUIDE.md](docs/INTERVIEW_GUIDE.md).

## Key Features

- **3D studio**: six card materials (Aurora, Graphite, Prism, Paper, Midnight, Solar), accent colour, three typefaces, two layouts, live preview that tilts towards the pointer and flips to show the QR code.
- **Identity and contact**: name, title, company, city, short bio, optional photo (https), e-mail, phone, website, LinkedIn / GitHub / X / Instagram handles.
- **Sharing**: unguessable public link per card, QR code (also downloadable as SVG), vCard 3.0 download, PNG export at 2100 × 1312 px, copy link, native share sheet on mobile.
- **Demo without sign-up**: one private sandbox per visitor, deleted after 24 hours by a MongoDB TTL index; nobody shares a demo account.
- **Accounts**: register and sign in to keep cards; dashboard to edit, share, duplicate and delete them; "anyone with the link" or "only me" visibility; view counter.
- **Works while the free API sleeps**: gallery and sample cards are bundled in the app; the studio saves drafts on the device and publishes them later.
- **English, French and Hebrew** with full right-to-left layout.
- **Accessibility**: keyboard navigation, visible focus, labelled controls, dialogs that trap Escape and return focus, motion reduced when the system asks for it.

## Tech Stack

| Layer | Tools |
|---|---|
| Web | React 19, Vite 8, React Router 7, Tailwind CSS 3, Framer Motion 12, Zustand 5, qrcode, html-to-image, lucide-react |
| API | Node.js 22, Express 4, Mongoose 8, Joi, JSON Web Tokens (HS256), bcrypt, Helmet, express-rate-limit |
| Database | MongoDB Atlas |
| Tests | Jest + Supertest (API), Vitest (web), Playwright (end to end) |
| CI / hosting | GitHub Actions, Render (static site + web service) |

## System Architecture

```mermaid
flowchart LR
  Browser["Browser<br/>React SPA"] -- "HTTPS JSON<br/>Bearer token" --> API["Express API<br/>Render web service"]
  API --> DB[("MongoDB Atlas<br/>users · cards_v2")]
  Browser -. "bundled sample cards<br/>device drafts" .-> Local["localStorage"]
  DB -. "TTL index deletes<br/>demo data after 24 h" .-> DB
```

More diagrams (request flow, publish sequence, data model): [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Project Structure

```
backend/
  app.js            Express app (middleware, routes, error handling)
  server.js         start-up: config, MongoDB connection, gallery seed
  config/env.js     reads and checks environment variables
  data/             card-options.json and showcase.json, shared with the web app
  lib/              validation (Joi), slugs, gallery seed
  middleware/       auth, rate limits, input sanitising, errors
  models/           User, Card
  routes/           auth.js, cards.js
  tests/            unit, api (no database), db (MongoDB)
frontend/
  src/components/   CardFace, SpatialCard, CardActions, Nav, ui primitives
  src/pages/        Landing, Explore, Studio, PublicCard, MyCards, Auth, About
  src/lib/          API client, templates, vCard, validation, export helpers
  src/store/        session and drafts (Zustand, persisted)
  src/i18n/         en, fr, he dictionaries and provider
  e2e/              Playwright journeys, layout checks, API mock
  scripts/          static route shells, screenshot capture
docs/               architecture, API, features, testing, interview guide, changelog
```

## Installation

Requirements: Node.js 20 or later, and a MongoDB database (local or Atlas) for the API.

```bash
git clone https://github.com/shay-acoca/FuturistCards.git
cd FuturistCards

cd backend && npm ci && cp .env.example .env   # fill MONGODB_URI
npm run dev                                     # http://localhost:5001

cd ../frontend && npm ci
npm run dev                                     # http://localhost:5173, /api is proxied to :5001
```

The web app also runs without the API: sample cards come from the bundle and the studio saves to the device.

## Environment Variables

API (`backend/.env`):

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | in production | At least 32 random characters; the API refuses to start in production without it |
| `CLIENT_URL` | yes | Comma-separated web origins allowed by CORS |
| `CORS_ORIGIN_PATTERN` | no | Regular expression for preview deployments |
| `DEMO_MODE` | no | `false` turns off `POST /api/auth/demo` |
| `PORT` | no | Defaults to 5001 |

Web (`frontend/.env`): `VITE_API_URL`, the API URL including `/api` (empty in development).

## Demo Mode

`POST /api/auth/demo` creates a user flagged `isDemo` with `expiresAt` set to 24 hours later, plus one card (the card the visitor designed, or a starter card). Both documents carry the same `expiresAt`, and TTL indexes on `users` and `cards_v2` delete them. Demo users are limited to 6 cards, cannot sign in with a password, and their tokens expire with the sandbox. There is no shared demo account and no public administrator account.

## API Documentation

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | – | Status, database state, demo flag |
| POST | `/api/auth/register` | – | Create an account |
| POST | `/api/auth/login` | – | Sign in |
| POST | `/api/auth/demo` | – | Start a demo sandbox (optional `{ card }`) |
| GET / PATCH | `/api/auth/me` | user | Read or rename the current user |
| GET | `/api/cards/showcase` | – | Gallery (`?template=`, `?q=`) |
| GET | `/api/cards/s/:slug` | – | Public card by link (counts a view) |
| GET | `/api/cards/mine` | user | Cards of the current user |
| POST | `/api/cards` | user | Create a card |
| GET / PATCH / DELETE | `/api/cards/:id` | owner | Read, update, delete |
| POST | `/api/cards/:id/duplicate` | owner | Private copy |

Request and response examples: [docs/API.md](docs/API.md).

## Database

- `users`: name, unique e-mail, bcrypt hash (`select: false`), `isDemo`, `isSystem`, `expiresAt` (TTL).
- `cards_v2`: owner, unique slug, template, theme, profile, contact, socials, visibility, views, `isShowcase`, `isDemo`, `expiresAt` (TTL).
- Version 1 cards stay untouched in the `cards` collection. Version 1 accounts can still sign in: their hash moves to the new field on first login.
- The eight gallery cards are upserted by slug on every start, owned by a system account that cannot sign in.

## Testing

| Suite | Command | Result (December 2026) |
|---|---|---|
| API without database | `cd backend && npm test` | 24 passed locally; the 23 database tests are skipped without `MONGODB_TEST_URI` |
| API with MongoDB | CI job `API (Jest + MongoDB)` | 47 passed (GitHub Actions, MongoDB 7) |
| Web unit | `cd frontend && npm run test:unit` | 20 passed |
| End to end | `npm run test:e2e` | 21 passed, 7 skipped (layout checks in one browser), locally and in CI |

Details: [docs/TESTING.md](docs/TESTING.md).

## Technical Challenges

- **3D without WebGL**: the card is HTML, so text stays sharp, selectable and translatable. Depth comes from CSS perspective, spring-driven rotation and a highlight positioned from the pointer; sizes use container units so one component serves the thumbnail, the studio and the PNG export.
- **A free API that sleeps**: the app wakes it on first load, never blocks on it, and falls back to bundled data or device drafts.
- **Static hosting with deep links**: `npm run build:static` writes a page per known route and a `404.html` that boots the app for any other path, such as a newly published `/c/<slug>`.

## Engineering Decisions

- One temporary user per demo visitor instead of a shared demo account (version 1's shared account could be deleted by anyone).
- Unguessable links (`name-xxxxx`) and a gallery restricted to curated sample cards, so user cards are never listed publicly.
- Validation in one place on each side: Joi on the API with unknown fields stripped, the same rules in `frontend/src/lib/validate.js` for instant feedback.
- A new collection instead of migrating version 1 cards in place: no risk to existing data.

## Deployment

| Service | Render setting |
|---|---|
| API (`FuturistCards`) | Root directory `backend`, build `npm ci`, start `npm start`, health check `/api/health`, env vars above |
| Web (static site) | Build `cd frontend && npm ci && npm run build:static`, publish directory `frontend/dist`, env `VITE_API_URL` |

`render.yaml` describes both services without any secret. Vercel also works (`frontend/vercel.json`), but the Vercel team that hosted version 1 is currently suspended.

## Current Limitations

- No password reset or e-mail verification yet.
- Photos are linked by URL, not uploaded.
- The free Render plan sleeps after inactivity, so the first API call can take up to a minute.
- Lighthouse has not been measured on the deployed site yet.

## Future Improvements

- Turn a demo sandbox into an account without losing its cards.
- Wallet passes (Apple / Google) and NFC tags pointing to the card link.
- Per-card analytics by day.

## Author

Shay Acoca, Junior Full Stack Developer, Jerusalem. [GitHub](https://github.com/shay-acoca) · [LinkedIn](https://www.linkedin.com/in/shay-acoca-046311302/)
