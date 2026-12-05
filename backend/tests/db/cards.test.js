const request = require('supertest');
const Card = require('../../models/Card');
const { ensureShowcase } = require('../../lib/showcase');
const showcase = require('../../data/showcase.json');
const { app, describeDb, connectTestDb, dropTestDb } = require('../helpers');

describeDb('cards', () => {
  let owner;
  let stranger;

  beforeAll(async () => {
    await connectTestDb();
    await ensureShowcase();
    const register = async (email) =>
      (await request(app).post('/api/auth/register').send({ name: 'Tester', email, password: 'long enough pw' })).body.token;
    owner = { Authorization: `Bearer ${await register('owner@example.com')}` };
    stranger = { Authorization: `Bearer ${await register('stranger@example.com')}` };
  });
  afterAll(dropTestDb);

  const draft = {
    template: 'prism',
    theme: { accent: '#c4b5fd', font: 'serif', layout: 'center' },
    profile: { fullName: 'Shira Gal', title: 'Engineer', bio: 'Builds things.' },
    contact: { email: 'shira@example.com', website: 'https://example.com' },
    socials: { github: '@shira' },
  };

  test('creating a card needs a session and valid data', async () => {
    expect((await request(app).post('/api/cards').send(draft)).status).toBe(401);
    const bad = await request(app).post('/api/cards').set(owner).send({ ...draft, contact: { website: 'javascript:alert(1)' } });
    expect(bad.status).toBe(400);
    expect(bad.body.errors[0].field).toBe('contact.website');
  });

  let card;
  test('the owner creates a card with a unique link', async () => {
    const res = await request(app).post('/api/cards').set(owner).send({ ...draft, owner: 'someone', views: 1000, isShowcase: true });
    expect(res.status).toBe(201);
    card = res.body.card;
    expect(card.slug).toMatch(/^shira-gal-[a-z0-9]{5}$/);
    expect(card).toMatchObject({ views: 0, isShowcase: false, visibility: 'link', socials: { github: 'shira' } });
  });

  test('anyone with the link sees the public view and each visit counts', async () => {
    const first = await request(app).get(`/api/cards/s/${card.slug}`);
    expect(first.status).toBe(200);
    expect(first.body.card).not.toHaveProperty('owner');
    expect(first.body.card).not.toHaveProperty('id');
    await request(app).get(`/api/cards/s/${card.slug}`);
    await request(app).get(`/api/cards/s/${card.slug}?preview=1`);
    const stored = await Card.findById(card.id);
    expect(stored.views).toBe(2);
  });

  test('PATCH merges nested fields and only the owner may change a card', async () => {
    const res = await request(app).patch(`/api/cards/${card.id}`).set(owner).send({ theme: { accent: '#ffffff' } });
    expect(res.body.card.theme).toEqual({ accent: '#ffffff', font: 'serif', layout: 'center' });
    expect((await request(app).patch(`/api/cards/${card.id}`).set(stranger).send({ profile: { fullName: 'Hacked' } })).status).toBe(404);
    expect((await request(app).delete(`/api/cards/${card.id}`).set(stranger)).status).toBe(404);
    expect((await request(app).get(`/api/cards/${card.id}`).set(stranger)).status).toBe(404);
    expect((await request(app).get('/api/cards/not-an-id').set(owner)).status).toBe(404);
  });

  test('a private card disappears from its public link', async () => {
    await request(app).patch(`/api/cards/${card.id}`).set(owner).send({ visibility: 'private' });
    expect((await request(app).get(`/api/cards/s/${card.slug}`)).status).toBe(404);
    await request(app).patch(`/api/cards/${card.id}`).set(owner).send({ visibility: 'link' });
    expect((await request(app).get(`/api/cards/s/${card.slug}`)).status).toBe(200);
  });

  test('duplicate creates a private copy with a new link', async () => {
    const res = await request(app).post(`/api/cards/${card.id}/duplicate`).set(owner);
    expect(res.status).toBe(201);
    expect(res.body.card.slug).not.toBe(card.slug);
    expect(res.body.card.visibility).toBe('private');
    expect(res.body.card.profile.fullName).toBe('Shira Gal');
  });

  test('the gallery lists curated cards only, with filters', async () => {
    const all = await request(app).get('/api/cards/showcase');
    expect(all.body.cards).toHaveLength(showcase.cards.length);
    expect(all.body.cards.every((c) => c.isShowcase)).toBe(true);
    const graphite = await request(app).get('/api/cards/showcase?template=graphite');
    expect(graphite.body.cards.every((c) => c.template === 'graphite')).toBe(true);
    const search = await request(app).get('/api/cards/showcase?q=architect');
    expect(search.body.cards.map((c) => c.slug)).toEqual(['yonatan-katz']);
    expect((await request(app).get('/api/cards/showcase?q=(.*')).status).toBe(200);
    expect((await request(app).get('/api/cards/showcase?template=neon')).status).toBe(400);
    expect((await request(app).get('/api/cards/showcase?q[$ne]=x')).status).toBe(200);
  });

  test('gallery cards cannot be edited through the API', async () => {
    const showcaseCard = await Card.findOne({ slug: 'maya-ronen' });
    const res = await request(app).patch(`/api/cards/${showcaseCard._id}`).set(owner).send({ profile: { fullName: 'Changed' } });
    expect(res.status).toBe(404);
  });

  test('the owner lists and deletes their cards', async () => {
    const mine = await request(app).get('/api/cards/mine').set(owner);
    expect(mine.body.cards).toHaveLength(2);
    expect((await request(app).delete(`/api/cards/${card.id}`).set(owner)).status).toBe(204);
    expect((await request(app).get(`/api/cards/s/${card.slug}`)).status).toBe(404);
  });
});
