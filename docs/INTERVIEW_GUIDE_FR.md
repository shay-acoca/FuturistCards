# FuturistCards — Guide d'entretien (pour moi)

À relire avant un entretien. Le but est de comprendre, pas de réciter. Chaque point renvoie au fichier où je peux vérifier.

## Qui a fait quoi (à dire honnêtement)

| Période | Travail | Comment |
|---|---|---|
| Sept. 2025 – janv. 2026 | Version 1 : API Express + MongoDB (utilisateurs, cartes, favoris, admin), app React 18, hébreu/anglais | Écrite par moi pendant et après la formation HackerU |
| Déc. 2026 | Audit de sécurité, réécriture de l'API, studio 3D, démo privée, partage (QR, vCard, PNG), tests, CI | Avec un assistant IA (Claude) à partir de mon cahier des charges ; j'ai relu chaque changement |

Phrase possible : « J'ai construit la version 1 pendant ma formation. En préparant mon portfolio, j'ai fait un audit avec un assistant IA : n'importe qui pouvait devenir administrateur et le site en ligne était blanc. J'ai reconstruit le projet en version 2 en dirigeant le travail et en relisant chaque modification. »

À relire avant l'entretien : `backend/routes/cards.js`, `backend/middleware/auth.js`, `frontend/src/components/SpatialCard.jsx`.

## Présentation en 30 secondes

« FuturistCards permet de créer une carte de visite numérique dans un studio 3D en direct, puis de la partager par lien ou par QR code. La personne qui la reçoit enregistre le contact en un geste. On peut tout essayer sans compte : chaque visiteur a un espace privé que la base supprime après 24 heures. React et Framer Motion côté interface, Express et MongoDB côté serveur, avec des tests API et Playwright en CI. »

## Présentation en 2 minutes

Ajouter :
- La version 1 avait des failles graves : l'inscription acceptait `role: admin`, un compte admin codé en dur fonctionnait en ligne, et le compte de démo partagé pouvait être supprimé par n'importe qui.
- La version 2 suit trois règles : tout valider avec Joi et refuser les champs inconnus ; seul le propriétaire peut modifier une carte (sinon 404) ; aucun compte partagé.
- Le studio : 6 modèles, aperçu en direct, validation côté client identique à l'API, publication possible même sans compte.
- Le partage : lien, QR code, vCard et image PNG.

## Présentation technique en 5 minutes

1. **Démo en direct** : ouvrir le studio, changer de modèle, taper un nom, retourner la carte, publier, scanner le QR code.
2. **Frontend** (`frontend/src`) : React 19 + Vite, état dans Zustand (`store/`), pages dans `pages/` (Studio, Explore, PublicCard). `CardFace.jsx` utilise les unités `cqw` : le même composant sert pour la miniature, l'aperçu et l'export PNG.
3. **Backend** (`backend/`) : Express, routes `routes/auth.js` et `routes/cards.js`, middleware `middleware/auth.js` (JWT).
4. **Base de données** : MongoDB Atlas avec Mongoose 8. Des index TTL suppriment les données de démo après 24 h.
5. **Communication** : le frontend appelle l'API en JSON (`lib/api.js`) avec le jeton JWT dans l'en-tête `Authorization`.
6. **Déploiement** : Render, un service web pour l'API et un site statique pour le frontend. `npm run build:static` crée une page HTML par route, donc les liens directs fonctionnent.

## Points clés à savoir expliquer

- **Authentification** : mots de passe hachés avec bcrypt (12 tours), champ caché par défaut (`select: false`). JWT signé en HS256 ; un jeton `alg: none` est refusé (testé).
- **Données protégées** : chaque route propriétaire cherche la carte avec `findOne({ _id, owner })`. Si rien ne correspond : 404, pour ne pas révéler que la carte existe. Test : `backend/tests/db/cards.test.js`.
- **Injection NoSQL** : parseur de requêtes simple, suppression des clés qui commencent par `$`, et schémas Joi.
- **Gestion des erreurs** : si l'API gratuite dort, la galerie vient du bundle et les brouillons sont gardés sur l'appareil (« Saved on this device »).
- **Effet 3D** : pas de WebGL, une carte HTML en perspective CSS ; la position du pointeur fait tourner la carte avec des ressorts Framer Motion. Désactivé si l'utilisateur préfère moins d'animations.

## Ce que j'ai appris

- « Ça marche chez moi » ne suffit pas : la version 1 avait des rapports « OK » alors que le site en ligne était blanc.
- Tester les règles importantes (propriétaire, validation, expiration) plutôt que tout tester un peu.
- Garder les affirmations du README liées à des résultats que je peux montrer.

## Difficultés

- Un mot de passe de base de données avait été publié dans la version 1. Il reste dans l'historique Git : la vraie correction est de le changer dans Atlas.
- Faire un composant de carte net à toutes les tailles (solution : container queries).

## Ce que je pourrais améliorer

Transformer une démo en vrai compte, la réinitialisation du mot de passe, l'envoi de photos vers un stockage, et des statistiques par jour pour chaque carte.

## Questions probables

**Pourquoi avoir reconstruit au lieu de corriger ?** Les problèmes étaient au cœur du code (rôle venant de la requête, faux utilisateurs acceptés, compte partagé). Une version plus petite et honnête était plus sûre que des correctifs sur ~30 000 lignes.

**Comment marche la démo sans compte partagé ?** `POST /api/auth/demo` crée un utilisateur `isDemo` avec `expiresAt` à +24 h. Un index TTL le supprime, et le middleware vérifie aussi la date. (`backend/routes/auth.js`)

**Pourquoi des liens comme `maya-ronen-k3x9q` ?** Lisibles, mais le suffixe aléatoire les rend uniques et difficiles à deviner. Un index unique protège des doublons.

**Comment est testée l'application ?** Tests unitaires et API côté serveur, tests sur une vraie base MongoDB dans GitHub Actions, Vitest et Playwright côté interface.

**Qu'est-ce que tu as fait toi ?** La version 1 seul. Pour la version 2, j'ai défini les objectifs, fait l'audit avec l'IA, relu et testé chaque changement. Je peux expliquer chaque règle de sécurité ci-dessus.
