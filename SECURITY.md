# Security policy

## Supported version

Only the `final-production` branch and the live deployment at https://futuristcards-web.onrender.com (API: https://futuristcards.onrender.com) are maintained. Older branches and tags do not receive fixes.

## Reporting a vulnerability

Please do not open a public issue. Email **shayacoca20@gmail.com** with `Security: FuturistCards` in the subject, the affected page, route or file, the steps to reproduce and the impact you expect. I reply within 7 days, and a confirmed issue is fixed before anything is made public. This is a portfolio project: there is no bug bounty.

## Scope

The React front end and the Express API in this repository.

## Measures in place

- JWT authentication with bcrypt-hashed passwords; the secret comes only from the environment.
- Every card route checks ownership; another user's card answers 404.
- Joi validation strips unknown fields (no mass assignment) and rejects `javascript:` links; login rejects operator objects such as `{"$ne": null}` (tested).
- Helmet headers, CORS limited to the front-end origin, rate limits on authentication and writes.
- Demo sandboxes expire after 24 hours through a MongoDB TTL index.
- CodeQL and the API tests (against a real MongoDB) run in CI.
