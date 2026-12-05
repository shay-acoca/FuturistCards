# Interview guide — FuturistCards

Plain-language notes to present and defend this project. Answers point to real files so you can open them during an interview.

## Who did what

Be precise about this; interviewers respect it.

| Period | Work | How |
|---|---|---|
| Sep 2025 – Jan 2026 (173 commits, branch `final-production`) | Version 1: Express + MongoDB API (users, cards, likes, favorites, admin routes), React 18 app with glassmorphism design, Hebrew/English, deployment attempts on Vercel and Render | Written by Shay during the HackerU Full Stack course and after it. |
| Dec 2026 (branch `improvement/portfolio-2026`) | Security audit, API rewrite, 3D studio front end, demo sandboxes, sharing (QR, vCard, PNG), tests, CI, documentation | Done with an AI coding assistant (Claude) working from Shay's brief, in reviewed commits. |

What to say: *"I built version 1 during my full-stack course. When I prepared my portfolio I ran a full audit with an AI assistant, found that anyone could become admin and that the live site was blank, and rebuilt it as version 2. I directed the work and reviewed every change; I can explain each decision and each test."* Before an interview, read `backend/routes/cards.js`, `backend/middleware/auth.js` and `frontend/src/components/SpatialCard.jsx` until you can explain them without notes.

## Pitches

**30 seconds.** FuturistCards lets you design a digital business card in a live 3D studio and share it with a link or a QR code; whoever receives it saves your contact in one tap. You can try it without signing up: each visitor gets a private sandbox that the database deletes after 24 hours. It's React and Framer Motion on the front, Express and MongoDB on the back, with API tests and Playwright tests in CI.

**2 minutes.** Add: version 1 was my HackerU project. An audit showed critical problems: registration accepted `role: admin`, a hard-coded admin login worked on the live API, the shared demo account could be deleted by anyone, and the hosted site was blank. Version 2 rewrote the API around three rules: validate everything with Joi and drop unknown fields, only the owner can touch a card (others get 404), and no shared accounts. The front end became a studio: six materials, live preview, client validation that mirrors the API, and a publish button that works even without an account. Sharing produces a link, a QR code, a vCard and a PNG.

**5 minutes.** Add a walkthrough: open the studio, change the template, type a name, flip the card, publish, scan the QR code with your phone, save the contact. Then show the code: `routes/auth.js` (demo sandbox with TTL), `routes/cards.js` (owner check, slug retry on collision), `CardFace.jsx` (container units for one component at every size), the tests that prove ownership and the CI run. Finish with limitations and what you would do next.

## Questions and answers

1. **What does the app do?** Create, customise and share digital business cards. Recipients open a public page, save the contact as a vCard, download the card as an image, or scan its QR code.

2. **Why did you rebuild it instead of fixing version 1?** The security problems were in the core: role from the request body, mock users accepted at login, plain-text passwords on profile update, a shared demo account. The front end showed invented statistics and admin screens fed by fake data. Rewriting a smaller, honest scope was faster and safer than patching ~30 000 lines.

3. **How does the demo work without a shared account?** `POST /api/auth/demo` creates a user with `isDemo: true` and `expiresAt` 24 hours ahead, plus one card with the same date. TTL indexes (`expireAfterSeconds: 0`) make MongoDB delete them. The auth middleware also checks the date, because the TTL monitor runs about once a minute. (`backend/routes/auth.js`, `backend/middleware/auth.js`)

4. **How do you stop users from editing someone else's card?** Every owner route loads the card with `findOne({ _id, owner: req.user._id })`. If nothing matches, it answers 404, not 403, so ids cannot be probed. Tested in `tests/db/cards.test.js`.

5. **How are passwords and tokens handled?** bcrypt with 12 rounds; the hash field is `select: false`. JWTs are signed with HS256 and verified with `algorithms: ['HS256']`, so a token with `alg: none` is refused (tested). Login compares against a dummy hash when the e-mail is unknown, so response time does not reveal which e-mails exist.

6. **How do you prevent NoSQL injection?** Three layers: Express's simple query parser (no nested objects from the URL), a middleware that removes keys starting with `$` or containing `.` from the body, and Joi schemas that require strings where strings are expected.

7. **How do you prevent XSS through card links?** Websites must be http(s) and photos https (Joi `uri({ scheme })`), social fields are handles that the front end turns into URLs, and React escapes all text. The only `dangerouslySetInnerHTML` renders the SVG produced by the QR library from our own URL.

8. **Why are card links like `maya-ronen-k3x9q`?** Readable, but the random suffix makes them unguessable and unique. A unique index protects against collisions; creation retries with a new suffix on a duplicate-key error.

9. **Why is the gallery limited to sample cards?** Listing user cards publicly would invite spam and expose people who only wanted to share a link. User cards are reachable by link only, and owners can switch them to "only me".

10. **How is the 3D effect built?** No WebGL: the card is HTML in a CSS perspective. Pointer position drives `rotateX/rotateY` through Framer Motion springs, and a radial gradient follows the pointer as a highlight. The back face is rotated 180° with `backface-visibility: hidden`. Text stays sharp and translatable.

11. **What about motion sensitivity and touch screens?** `useReducedMotion` disables tilt, floating and scroll effects; a CSS rule shortens remaining animations. Tilt is also off when the device has no fine pointer. A Playwright test checks that no transform is applied with reduced motion.

12. **How does one card component work at every size?** `CardFace` sets `container-type: inline-size` and sizes everything in `cqw`. The same markup is the 160 px thumbnail, the studio preview and the 1050 px node exported to PNG.

13. **How does the PNG export work?** An off-screen copy of the card at 1050 px is converted by `html-to-image` at pixel ratio 2. The library is loaded only when the user clicks. The E2E test checks the PNG signature and width (2100 px).

14. **What happens when the free API is asleep?** The app sends a health request on first load to wake it. The gallery and sample cards come from the bundle, the studio keeps working, and publishing falls back to saving on the device; drafts appear under "Saved on this device".

15. **Why do the API and the front end share JSON files?** `card-options.json` and `showcase.json` live in `backend/data` and are imported by Vite. A unit test fails if a template exists on one side only.

16. **How is the app tested?** API: unit tests, API tests without a database, and database tests against MongoDB 7 in GitHub Actions. Web: Vitest for helpers and translations, Playwright for seven user journeys on desktop and mobile with a mocked API, plus layout checks at six widths.

17. **How does deployment work?** Render: a web service for the API (root `backend`) and a static site for the front end. `npm run build:static` writes an HTML page per route and a `404.html` that boots the app for any other path, so deep links work without rewrite rules.

18. **What did you do about the leaked database password?** It was committed in version 1 (`render.yaml`, deployment notes). Version 2 removes it from the tree, but it stays in Git history, so the only real fix is rotating the password in Atlas and updating the Render variable.

19. **What would you improve next?** Converting a demo sandbox into an account, password reset, photo upload to object storage, and per-day analytics for each card.

20. **What did you learn?** That "it works on my machine" is not done: version 1 had passing reports in the repo while the live site was blank and admin was one request away. Now I check the deployed site, write tests for the rules that matter (ownership, validation, expiry), and keep claims in the README tied to results I can show.
