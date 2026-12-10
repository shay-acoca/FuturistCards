# FuturistCards

[English](README.md) · **Français** · [עברית](README.he.md)

[![CI](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml)

Des cartes de visite numériques créées dans un studio 3D en direct, partagées par lien ou QR code, et ajoutées aux contacts d'un téléphone en un geste.

<a href="https://futuristcards-web.onrender.com"><img src="docs/screenshot.jpg" alt="Page d'accueil de FuturistCards : des cartes de visite 3D sur fond sombre" width="100%"></a>

**[Démo en ligne → futuristcards-web.onrender.com](https://futuristcards-web.onrender.com)** · site statique, toujours en ligne, sans inscription

## Présentation

C'était mon projet final de la formation Full Stack de HackerU (septembre 2025 à janvier 2026). Le sujet : une application CRUD de cartes de visite. En décembre 2026, je l'ai fait auditer : la première API avait un compte de démo partagé que n'importe qui pouvait supprimer, et des vérifications de propriétaire manquantes. La version 2 corrige cela et transforme les cartes en quelque chose qu'on a vraiment envie de partager.

## Fonctionnalités principales

- **Studio** : six matières de carte, couleur d'accent, polices et mises en page, avec un aperçu en direct qui s'incline vers le pointeur et se retourne pour montrer le QR code.
- **Partage** : un lien impossible à deviner pour chaque carte, un QR code (téléchargement SVG), un fichier vCard, un export PNG et le menu de partage du téléphone.
- **Démo sans inscription** : chaque visiteur reçoit un espace privé, supprimé au bout de 24 heures.
- **Comptes** : un tableau de bord pour modifier, dupliquer et supprimer ses cartes, des réglages de visibilité et un compteur de vues.
- **Fonctionne sans l'API** : des cartes d'exemple sont livrées avec l'application et les brouillons sont enregistrés sur l'appareil, donc le site marche pendant que l'API gratuite dort.
- Anglais, français et hébreu (de droite à gauche), utilisable au clavier et avec un lecteur d'écran.

## Technologies

<p><img src="https://skillicons.dev/icons?i=js,react,vite,tailwind,nodejs,express,mongodb,jest,vitest,githubactions" alt="JavaScript, React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Jest, Vitest, GitHub Actions" height="40"></p>

| Partie | Technologies |
| --- | --- |
| Front-end | React 19, Vite, React Router 7, Tailwind CSS, Framer Motion, Zustand, qrcode, html-to-image |
| API | Node.js 22, Express 4, Mongoose 9, Joi, JWT, bcrypt, Helmet, express-rate-limit |
| Base de données | MongoDB Atlas |
| Tests et hébergement | Jest + Supertest, Vitest, Playwright, GitHub Actions, Render |

## Fonctionnement

1. **Création.** Le studio modifie un objet carte dans un store Zustand et l'enregistre comme brouillon sur l'appareil. La carte elle-même est du HTML, pas du WebGL : la perspective CSS et des animations à ressort donnent la profondeur, et le texte reste net et sélectionnable.
2. **Démarrage de la démo.** `POST /api/auth/demo` crée un utilisateur temporaire. La carte déjà créée par le visiteur devient sa première carte. Les deux documents reçoivent une date `expiresAt`, et un index TTL de MongoDB les supprime au bout de 24 heures.
3. **Publication.** `POST /api/cards` vérifie le jeton (`requireUser`), applique une limite d'écriture, valide le contenu avec Joi (les champs inconnus sont retirés) et enregistre la carte avec un identifiant unique.
4. **Modification.** Chaque route `/api/cards/:id` passe par `loadOwnCard`, qui ne trouve une carte que si elle appartient à l'utilisateur connecté. La carte d'un autre utilisateur répond 404.
5. **Partage.** La page publique charge la carte par son identifiant et incrémente son compteur de vues. Les fichiers vCard et PNG sont créés dans le navigateur.

## Architecture

```
frontend/src/
├── pages/        Landing, Studio, Explore, MyCards, PublicCard, Auth
├── components/   CardFace, SpatialCard (inclinaison 3D), CardActions
├── lib/          client API, validation, vCard, export PNG, modèles
└── store/        session et brouillons (Zustand)
backend/
├── routes/       auth.js, cards.js
├── middleware/   auth, limites de requêtes, nettoyage des entrées, erreurs
├── models/       User, Card (avec index TTL pour les données de démo)
└── lib/          schémas de validation, identifiants, cartes d'exemple
```

Les règles de validation existent une seule fois de chaque côté : Joi dans `backend/lib/validation.js`, les mêmes règles dans `frontend/src/lib/validate.js`.

## Lancer le projet

```bash
cd backend && npm ci && cp .env.example .env   # MONGODB_URI, JWT_SECRET (32 caractères ou plus), CLIENT_URL
npm run dev                                     # http://localhost:5001

cd ../frontend && npm ci
npm run dev                                     # http://localhost:5173
```

## Tests

```bash
cd backend && npm test             # 47 tests de l'API (ceux qui utilisent la base demandent MONGODB_TEST_URI ; la CI démarre MongoDB)
cd frontend && npm run test:unit   # 20 tests unitaires
cd frontend && npm run test:e2e    # 23 tests Playwright
```

La CI lance les trois suites, le lint et le build à chaque push, ainsi que CodeQL.

## État du projet

**Application fonctionnelle, version 2, en ligne.** La version 1 était mon projet final chez HackerU. La version 2 a été reconstruite avec l'aide d'assistants de code IA après l'audit de sécurité ; je relis, je teste et je déploie chaque changement.

Limites connues : pas encore de réinitialisation du mot de passe ni de vérification de l'e-mail, les photos sont liées par URL et non téléversées, et le serveur gratuit de l'API se met en veille.

## Démo en ligne

- Site : **https://futuristcards-web.onrender.com** (site statique, toujours disponible). Ouvrez **Studio**, créez une carte et appuyez sur **Publish** : aucune inscription nécessaire.
- API : https://futuristcards.onrender.com/api/health (le premier appel peut prendre jusqu'à une minute)

© Shay Acoca.
