import { readFileSync } from 'node:fs';

const showcase = JSON.parse(readFileSync(new URL('../../backend/data/showcase.json', import.meta.url), 'utf8'));

// In-memory stand-in for the API, close enough to the real routes for UI journeys.
export async function mockApi(page, { offline = false, databaseDown = false } = {}) {
  if (offline) {
    await page.route('**/api/**', (route) => route.abort('failed'));
    return null;
  }
  if (databaseDown) {
    // What the real API answers when MongoDB is unreachable.
    await page.route('**/api/**', (route) =>
      route.request().url().endsWith('/api/health')
        ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'ok', database: 'disconnected', demoMode: true }) })
        : route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ message: 'The database is not reachable right now. Try again in a minute.' }) })
    );
    return null;
  }
  const db = { cards: new Map(), seq: 0 };
  const publicView = (c) => ({ slug: c.slug, template: c.template, theme: c.theme, profile: c.profile, contact: c.contact, socials: c.socials, views: c.views, isShowcase: !!c.isShowcase, updatedAt: c.updatedAt });
  const ownerView = (c) => ({ ...publicView(c), id: c.id, visibility: c.visibility, isDemo: true, createdAt: c.updatedAt });
  for (const c of showcase.cards) db.cards.set(`s-${c.slug}`, { ...c, id: `s-${c.slug}`, isShowcase: true, visibility: 'link', views: 0, updatedAt: new Date().toISOString() });
  const create = (body) => {
    db.seq += 1;
    const id = `card${db.seq}`;
    const name = (body.profile?.fullName || 'card').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const card = { visibility: 'link', socials: {}, contact: {}, theme: {}, ...body, id, slug: `${name}-abc${db.seq}`, views: 0, updatedAt: new Date().toISOString(), owned: true };
    db.cards.set(id, card);
    return card;
  };
  const json = (route, status, body) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api/, '');
    const method = request.method();
    const body = request.postData() ? JSON.parse(request.postData()) : {};

    if (path === '/health') return json(route, 200, { status: 'ok', database: 'connected', demoMode: true });
    if (path === '/cards/showcase') return json(route, 200, { cards: [...db.cards.values()].filter((c) => c.isShowcase).map(publicView) });
    if (path.startsWith('/cards/s/')) {
      const card = [...db.cards.values()].find((c) => c.slug === path.split('/').pop() && c.visibility === 'link');
      return card ? json(route, 200, { card: publicView(card) }) : json(route, 404, { message: 'Card not found' });
    }
    if (path === '/auth/demo' && method === 'POST') {
      const card = create(body.card || showcase.demoStarter);
      return json(route, 201, {
        token: 'demo-token',
        user: { id: 'u1', name: 'Demo visitor', email: null, isDemo: true, expiresAt: new Date(Date.now() + 864e5).toISOString() },
        starterCardId: card.id,
      });
    }
    if (path === '/cards/mine') return json(route, 200, { cards: [...db.cards.values()].filter((c) => c.owned).map(ownerView), limit: 6 });
    if (path === '/cards' && method === 'POST') return json(route, 201, { card: ownerView(create(body)) });
    const match = path.match(/^\/cards\/([^/]+)(\/duplicate)?$/);
    if (match) {
      const card = db.cards.get(match[1]);
      if (!card || !card.owned) return json(route, 404, { message: 'Card not found' });
      if (match[2]) return json(route, 201, { card: ownerView(create({ ...card, visibility: 'private' })) });
      if (method === 'GET') return json(route, 200, { card: ownerView(card) });
      if (method === 'DELETE') {
        db.cards.delete(card.id);
        return route.fulfill({ status: 204 });
      }
      if (method === 'PATCH') {
        for (const key of ['theme', 'profile', 'contact', 'socials']) if (body[key]) card[key] = { ...card[key], ...body[key] };
        if (body.template) card.template = body.template;
        if (body.visibility) card.visibility = body.visibility;
        return json(route, 200, { card: ownerView(card) });
      }
    }
    return json(route, 404, { message: 'Not found' });
  });
  return db;
}
