# API reference

Base URL: `https://futuristcards.onrender.com/api` in production, `http://localhost:5001/api` locally.
All bodies are JSON. Authenticated routes need `Authorization: Bearer <token>`.
Errors always look like `{ "message": "…" }`; validation errors add `errors: [{ field, message }]`.

## Health

`GET /health` → `200 { "status": "ok", "database": "connected", "demoMode": true, "uptimeSeconds": 42 }`

Every other route answers `503` while the database is unreachable.

## Accounts

### `POST /auth/register`
```json
{ "name": "Ann Lee", "email": "ann@example.com", "password": "at least 8 chars" }
```
`201 { token, user }` · `409` e-mail taken · `400` validation. Any other field (such as `role`) is ignored.

### `POST /auth/login`
`{ "email", "password" }` → `200 { token, user }` · `401 Wrong e-mail or password.` (same message and timing for an unknown e-mail).
Rate limit: 20 requests per 15 minutes per IP on register and login.

### `POST /auth/demo`
Optional body `{ "card": <card> }`. Creates a temporary user and one card, both deleted after 24 hours.
`201 { token, user: { isDemo: true, expiresAt, email: null }, starterCardId }`. Rate limit: 12 per hour per IP.

### `GET /auth/me` · `PATCH /auth/me { "name" }`
Current user. The token is refused if the user no longer exists, is a system account or has expired.

## Cards

A card:
```json
{
  "template": "prism",
  "theme": { "accent": "#c4b5fd", "font": "sans", "layout": "center" },
  "profile": { "fullName": "Leah Adler", "title": "Creative Director", "company": "Prism & Co. Studio", "bio": "…", "location": "Jerusalem", "avatarUrl": "https://…" },
  "contact": { "email": "leah@example.com", "phone": "+1 555 0103", "website": "https://example.com/leah" },
  "socials": { "linkedin": "", "github": "leah", "x": "", "instagram": "" },
  "visibility": "link"
}
```
Rules: `fullName` 2–80 characters (required on create); `bio` ≤ 280; `website` http(s) only; `avatarUrl` https only; `phone` digits, spaces and `+ ( ) . -`; social values are handles (`@` is stripped); `accent` `#rrggbb`; `template`, `font`, `layout`, `visibility` from `backend/data/card-options.json`. Unknown fields are dropped.

| Route | Auth | Response |
|---|---|---|
| `GET /cards/showcase?template=&q=` | – | `{ cards: [public card] }`, curated sample cards only |
| `GET /cards/s/:slug` | – | `{ card: public card }`, adds one view (`?preview=1` does not); `404` if private, expired or unknown |
| `GET /cards/mine` | user | `{ cards: [owner card], limit }` |
| `POST /cards` | user | `201 { card }`; `429` past the limit (6 in the demo, 50 for accounts) |
| `GET /cards/:id` | owner | `{ card }` |
| `PATCH /cards/:id` | owner | `{ card }`; nested groups are merged field by field |
| `POST /cards/:id/duplicate` | owner | `201 { card }` private copy with a new slug |
| `DELETE /cards/:id` | owner | `204` |

Cards of other users, gallery cards and malformed ids all answer `404 Card not found`, so ids cannot be probed.

Public card fields: `slug, template, theme, profile, contact, socials, views, isShowcase, updatedAt`. Owner card adds `id, visibility, isDemo, expiresAt, createdAt`.

Write routes are limited to 60 requests per minute per IP.
