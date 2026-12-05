# Architecture

## Overview

```mermaid
flowchart LR
  subgraph Client["Browser"]
    SPA["React SPA<br/>pages · components"]
    Store["Zustand stores<br/>session · drafts"]
    Bundle["Bundled data<br/>showcase.json · card-options.json"]
  end
  subgraph Render["Render"]
    Static["Static site<br/>route shells + 404.html"]
    API["Express API"]
  end
  DB[("MongoDB Atlas")]
  Static -- "HTML, JS, CSS" --> SPA
  SPA -- "fetch + Bearer token" --> API
  API -- Mongoose --> DB
  SPA <--> Store
  SPA --> Bundle
```

`backend/data/card-options.json` (template ids, fonts, layouts, limits) and `backend/data/showcase.json` (gallery cards) are read by both the API and the web app, so the two can never disagree on what a valid template is.

## Request pipeline (API)

```mermaid
flowchart TD
  R[Request] --> H[helmet · CORS allow-list · compression]
  H --> J["express.json (32 kB) · operator-key strip"]
  J --> HC{"/api/health?"}
  HC -- yes --> OK[200 status]
  HC -- no --> DBC{"MongoDB connected?"}
  DBC -- no --> E503[503 JSON]
  DBC -- yes --> RL[rate limits]
  RL --> AU["authenticate: HS256 only,<br/>user exists, not system, not expired"]
  AU --> V["Joi validate: types, lengths,<br/>http(s) links, unknown keys stripped"]
  V --> OW["owner check: findOne({ _id, owner })<br/>else 404"]
  OW --> C[handler]
  C --> ERR["error handler: JSON, no stack"]
```

## Publishing a card without an account

```mermaid
sequenceDiagram
  participant V as Visitor
  participant W as Web app
  participant A as API
  participant M as MongoDB
  V->>W: designs a card in /studio
  W->>W: client validation (lib/validate.js)
  V->>W: Publish
  W->>A: POST /api/auth/demo { card }
  A->>A: Joi validates the card
  A->>M: create user (isDemo, expiresAt = now + 24 h)
  A->>M: create card (same expiresAt, random slug)
  A-->>W: token, user, starterCardId
  W->>A: GET /api/cards/:id (Bearer)
  A-->>W: card with slug
  W->>V: share sheet: link, QR, vCard, PNG
  Note over M: 24 h later the TTL monitor deletes both documents
```

If the API cannot be reached, the card is stored in `localStorage` (`fc-drafts`) and listed under "Saved on this device" until it is published.

## Data model

```mermaid
erDiagram
  USER ||--o{ CARD : owns
  USER {
    string name
    string email "unique, lowercase"
    string passwordHash "bcrypt, select false"
    boolean isDemo
    boolean isSystem "gallery owner, cannot sign in"
    date expiresAt "TTL"
  }
  CARD {
    objectId owner
    string slug "unique, name + 5 random chars"
    string template "aurora | graphite | prism | paper | midnight | solar"
    object theme "accent, font, layout"
    object profile "fullName, title, company, bio, location, avatarUrl"
    object contact "email, phone, website"
    object socials "linkedin, github, x, instagram handles"
    string visibility "link | private"
    number views
    boolean isShowcase
    boolean isDemo
    date expiresAt "TTL"
  }
```

## Front end

- `App.jsx` lazy-loads every page except the landing page and starts a health check on load to wake the free API.
- `components/CardFace.jsx` draws a card with container-query units, so the same markup works at 160 px (thumbnail) and 1050 px (PNG export).
- `components/SpatialCard.jsx` wraps it in a 3D scene: spring-driven `rotateX/rotateY` from the pointer, a radial highlight positioned with `useMotionTemplate`, and a back face (QR code) shown with `rotateY(180deg)` and `backface-visibility: hidden`.
- `store/session.js` keeps the bearer token and signs out on any 401; `store/drafts.js` keeps device drafts and the unsaved studio card.
- `i18n/` is a small provider: three dictionaries checked by a unit test for identical keys and placeholders; Hebrew sets `dir="rtl"` on `<html>`.

## Security summary

| Risk | Version 1 | Version 2 |
|---|---|---|
| Privilege escalation | `role` accepted at registration (`admin` included) | Role never read from requests; no admin features |
| Hard-coded credentials | Mock admin `admin@futuristcards.com / admin123` accepted by `/login` | No mock users |
| Shared demo account | Password in source; any visitor could delete it | One temporary user per visitor |
| Plain-text passwords | `PUT /api/auth/profile` stored the new password unhashed | No password field accepted outside registration |
| CORS | Any `*.vercel.app` origin | Explicit allow-list from `CLIENT_URL` |
| Secrets in Git | Atlas password in `render.yaml` and docs | Removed from the tree (rotation required: it stays in history) |
| Injection | Raw request objects in queries | Joi types + `$`/`.` key stripping + simple query parser |
| Error leaks | `error.message` returned to clients | Generic JSON errors, details in server logs only |
