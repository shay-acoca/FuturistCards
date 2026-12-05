# Testing

## API (`backend`)

```bash
npm test                                         # unit + API tests; database tests skipped
MONGODB_TEST_URI=mongodb://localhost:27017 npm test   # everything
```

| File | What it proves |
|---|---|
| `tests/unit/validation.test.js` | Card rules (javascript:/data: links, http avatar, bad colour, unknown template, handles), role ignored at registration, operator objects refused, slugs, sanitising, config checks |
| `tests/api/public.test.js` | Health without a database, 503 instead of hanging, JSON 404, CORS allow-list and preview pattern, security headers, invalid JSON |
| `tests/db/auth.test.js` | Register/login, duplicate e-mail, same message for unknown e-mail, operator payloads, `alg: none` and foreign tokens refused, version 1 password migration, system account locked |
| `tests/db/demo.test.js` | Separate sandboxes per visitor, 24 h expiry and TTL index, demo card limit, expired session refused, designed card becomes the starter, demo accounts cannot log in |
| `tests/db/cards.test.js` | Ownership (404 for others), validation, slug format, view counting, private cards hidden, nested PATCH merge, duplicate, gallery filters and regex-safe search, gallery cards not editable |

Each database test file uses its own database name, so files can run in parallel. In CI they run against a `mongo:7` service.

## Web (`frontend`)

```bash
npm run test:unit            # Vitest
PW_CHANNEL=chrome npm run test:e2e   # Playwright against the production build
```

- `src/lib/lib.test.js`: card helpers, vCard escaping, validation parity with the API, template ids equal to the API's, fictional sample data, identical keys and placeholders in the three languages.
- `e2e/journeys.spec.js` (desktop 1440 px and Pixel 7 390 px): publish without an account and share, offline drafts and field errors, vCard and PNG downloads, unknown link, gallery filters with the API offline, Hebrew RTL, dashboard duplicate and delete.
- `e2e/responsive.spec.js`: no horizontal overflow on six pages at 375, 390, 768, 1024, 1440 and 1920 px; pointer tilt disabled with reduced motion.
- The API is replaced by `e2e/mock-api.js` so the journeys are deterministic.

## Results

| Suite | Local (5 December 2026) | GitHub Actions (commit `f3a2424`) |
|---|---|---|
| API | 24 passed, 23 skipped (no MongoDB) | 47 passed against MongoDB 7 |
| Web unit | 20 passed | passed |
| Playwright | 21 passed, 7 skipped | 21 passed, 7 skipped |

The first CI run failed twice, both real bugs: version 1 accounts could not sign in (the login query required `isDemo: false`, a field old documents lack) and the gallery lost a filter when two changes happened quickly. Both are fixed in the commits that follow. Lighthouse has not been measured on a deployed build yet.
