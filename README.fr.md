# FuturistCards

[English](README.md) · **Français** · [עברית](README.he.md)

[![CI](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml)

Des cartes de visite numériques conçues dans un studio 3D en direct, partagées par lien ou QR code, et enregistrées dans les contacts du téléphone en un geste.

**Démo en ligne :** https://futuristcards-web.onrender.com (site statique, toujours disponible). Ouvrez le **Studio**, créez une carte et appuyez sur **Publish** : aucune inscription n'est nécessaire.
**API :** https://futuristcards.onrender.com/api/health (serveur gratuit : le premier appel peut prendre jusqu'à une minute)

## Pourquoi ce projet

C'était mon projet final de la formation Full Stack de HackerU (septembre 2025 à janvier 2026). En décembre 2026, il a été audité puis reconstruit en version 2, car la première API avait de vrais problèmes de sécurité : un compte de démo partagé que n'importe qui pouvait supprimer, et des vérifications de propriétaire manquantes.

## Fonctionnalités principales

- **Studio 3D** : six matières de carte, couleur d'accent, polices et mises en page, avec un aperçu en direct qui s'incline vers le pointeur et se retourne pour montrer le QR code.
- **Partage** : un lien impossible à deviner par carte, un QR code (téléchargeable en SVG), un fichier vCard, un export PNG et le menu de partage du téléphone.
- **Démo sans inscription** : chaque visiteur obtient un espace privé, supprimé après 24 heures par un index TTL MongoDB.
- **Comptes** : tableau de bord pour modifier, dupliquer et supprimer les cartes, réglage de visibilité, compteur de vues.
- Fonctionne même quand l'API gratuite dort : les cartes d'exemple sont livrées avec l'application, et les brouillons sont enregistrés sur l'appareil.
- Anglais, français et hébreu (de droite à gauche), utilisable au clavier et avec un lecteur d'écran.

## Technologies

React 19, Vite, React Router 7, Tailwind CSS, Framer Motion, Zustand · Node.js 22, Express 4, Mongoose 8, Joi, JWT, bcrypt, Helmet, express-rate-limit · MongoDB Atlas · Jest + Supertest, Vitest, Playwright · GitHub Actions, Render.

## Fonctionnement

- La carte est en HTML, pas en WebGL : le texte reste net et sélectionnable. La profondeur vient de la perspective CSS et d'une rotation animée par ressort.
- La validation est au même endroit de chaque côté : Joi sur l'API, qui retire les champs inconnus, et les mêmes règles dans `frontend/src/lib/validate.js`.
- `npm run build:static` écrit une page par route connue et un `404.html` qui démarre l'application pour toute autre adresse.

## Lancer en local

```bash
cd backend && npm ci && cp .env.example .env   # MONGODB_URI, JWT_SECRET (32 caractères minimum), CLIENT_URL
npm run dev                                     # http://localhost:5001
cd ../frontend && npm ci
npm run dev                                     # http://localhost:5173
```

## Tests

```bash
cd backend && npm test             # API ; les tests avec base demandent MONGODB_TEST_URI (la CI lance MongoDB)
cd frontend && npm run test:unit
npm run test:e2e                   # Playwright
```

## Limites connues

- Pas encore de réinitialisation du mot de passe ni de vérification de l'e-mail.
- Les photos sont liées par URL, pas téléversées.
- Le serveur gratuit de l'API se met en veille quand personne ne l'utilise.

## Ma façon de travailler

La version 1 était mon projet final chez HackerU. La version 2 a été reconstruite avec des assistants de code IA (Claude) après un audit de sécurité. Je relis, je teste et je déploie chaque changement.

© Shay Acoca.
