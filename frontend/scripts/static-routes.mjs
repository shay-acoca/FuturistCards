// Writes dist/<route>/index.html for every public route, with its own title and
// description, plus dist/404.html. Static hosts without rewrite rules (Render
// static sites) then serve the app on deep links: known routes answer 200 and
// any other path (such as a newly published /c/<slug>) falls back to 404.html,
// which boots the same app.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(here, '../dist');
const showcase = JSON.parse(readFileSync(resolve(here, '../../backend/data/showcase.json'), 'utf8'));
const shell = readFileSync(resolve(dist, 'index.html'), 'utf8');

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const BRAND = 'FuturistCards';

function page(title, description) {
  return shell
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escape(description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escape(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${escape(description)}$2`);
}

const routes = [
  ['explore', `Sample cards · ${BRAND}`, 'Browse sample digital business cards and try the QR code, vCard and image export.'],
  ['studio', `Studio · ${BRAND}`, 'Design a digital business card with a live 3D preview. No sign-up needed.'],
  ['cards', `My cards · ${BRAND}`, 'Manage, share and duplicate your digital business cards.'],
  ['login', `Sign in · ${BRAND}`, 'Sign in to keep your digital business cards.'],
  ['register', `Create an account · ${BRAND}`, 'Create an account to keep your digital business cards.'],
  ['about', `Case study · ${BRAND}`, 'How FuturistCards was audited and rebuilt: architecture, security fixes and decisions.'],
  ...showcase.cards.map((c) => [`c/${c.slug}`, `${c.profile.fullName} · ${BRAND}`, `${c.profile.title}, ${c.profile.company}. Sample card with fictional details.`]),
];

for (const [route, title, description] of routes) {
  const dir = resolve(dist, route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'index.html'), page(title, description));
}
writeFileSync(resolve(dist, '404.html'), shell);
console.log(`static-routes: ${routes.length} route shells + 404.html`);
