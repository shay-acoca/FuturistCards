# Features

| Feature | Where | Status |
|---|---|---|
| Landing with a 3D card stack that tilts back on scroll | `pages/Landing.jsx` | Done |
| Pointer tilt, moving highlight, flip to QR code | `components/SpatialCard.jsx` | Done (off on touch and reduced motion) |
| Six card materials | `lib/templates.js` | Done |
| Studio: template, identity, contact, style tabs with live preview | `pages/Studio.jsx` | Done |
| Client validation matching the API | `lib/validate.js` | Done |
| Publish without an account (demo sandbox receives the card) | `POST /api/auth/demo`, `store/session.js` | Done |
| Offline drafts saved on the device | `store/drafts.js` | Done |
| Public card page with contact list and social links | `pages/PublicCard.jsx` | Done |
| vCard 3.0 download | `lib/vcard.js` | Done |
| PNG export 2100 × 1312 | `components/CardActions.jsx` | Done |
| QR code (view and SVG download) | `lib/hooks.js` (`useQrSvg`) | Done |
| Copy link and native share | `components/CardActions.jsx` | Done |
| Gallery with template filter and search | `pages/Explore.jsx`, `GET /api/cards/showcase` | Done |
| Accounts: register, sign in, sign out | `pages/Auth.jsx` | Done |
| Dashboard: edit, share, duplicate, delete, views | `pages/MyCards.jsx` | Done |
| Visibility: anyone with the link / only me | Studio style tab | Done |
| English, French, Hebrew (RTL) | `i18n/` | Done |
| Password reset, e-mail verification | – | Not built |
| Photo upload | – | Not built (photo by https URL) |
| Convert a demo sandbox into an account | – | Not built |
