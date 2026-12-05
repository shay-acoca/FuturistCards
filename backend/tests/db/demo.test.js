const request = require('supertest');
const User = require('../../models/User');
const Card = require('../../models/Card');
const options = require('../../data/card-options.json');
const { app, describeDb, connectTestDb, dropTestDb } = require('../helpers');

describeDb('demo sessions', () => {
  beforeAll(connectTestDb);
  afterAll(dropTestDb);

  test('each visitor gets a private, temporary sandbox with a starter card', async () => {
    const a = await request(app).post('/api/auth/demo');
    const b = await request(app).post('/api/auth/demo');
    expect(a.status).toBe(201);
    expect(a.body.user).toMatchObject({ isDemo: true, email: null });
    expect(a.body.user.id).not.toBe(b.body.user.id);

    const hours = (new Date(a.body.user.expiresAt) - Date.now()) / 3600000;
    expect(hours).toBeGreaterThan(23.9);
    expect(hours).toBeLessThanOrEqual(24);

    const mine = await request(app).get('/api/cards/mine').set('Authorization', `Bearer ${a.body.token}`);
    expect(mine.body.cards).toHaveLength(1);
    expect(mine.body.cards[0]).toMatchObject({ id: a.body.starterCardId, isDemo: true, visibility: 'link' });
    expect(mine.body.limit).toBe(options.limits.demoCards);

    // Visitor B cannot see or edit visitor A's card.
    const other = await request(app).get(`/api/cards/${a.body.starterCardId}`).set('Authorization', `Bearer ${b.body.token}`);
    expect(other.status).toBe(404);
  });

  test('demo users and cards carry an expiry date for the TTL index', async () => {
    const res = await request(app).post('/api/auth/demo');
    const user = await User.findById(res.body.user.id);
    const card = await Card.findById(res.body.starterCardId);
    expect(user.expiresAt).toBeInstanceOf(Date);
    expect(card.expiresAt.getTime()).toBe(user.expiresAt.getTime());
    const indexes = await Card.collection.indexes();
    expect(indexes.find((i) => i.key.expiresAt)).toMatchObject({ expireAfterSeconds: 0 });
  });

  test('a demo is limited in cards', async () => {
    const { body } = await request(app).post('/api/auth/demo');
    const auth = { Authorization: `Bearer ${body.token}` };
    for (let i = 1; i < options.limits.demoCards; i += 1) {
      const res = await request(app).post('/api/cards').set(auth).send({ profile: { fullName: `Card ${i}` } });
      expect(res.status).toBe(201);
    }
    const over = await request(app).post('/api/cards').set(auth).send({ profile: { fullName: 'One too many' } });
    expect(over.status).toBe(429);
  });

  test('an expired demo session is refused even before MongoDB deletes it', async () => {
    const { body } = await request(app).post('/api/auth/demo');
    await User.updateOne({ _id: body.user.id }, { expiresAt: new Date(Date.now() - 1000) });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${body.token}`);
    expect(res.status).toBe(401);
  });

  test('a card designed before the demo becomes the starter card', async () => {
    const card = { template: 'solar', profile: { fullName: 'Visitor Card' }, socials: { github: '@me' }, owner: 'x' };
    const res = await request(app).post('/api/auth/demo').send({ card });
    expect(res.status).toBe(201);
    const stored = await Card.findById(res.body.starterCardId);
    expect(stored).toMatchObject({ template: 'solar', isDemo: true });
    expect(stored.profile.fullName).toBe('Visitor Card');
    expect(stored.socials.github).toBe('me');
    expect(String(stored.owner)).toBe(res.body.user.id);
    const bad = await request(app).post('/api/auth/demo').send({ card: { profile: {} } });
    expect(bad.status).toBe(400);
  });

  test('demo accounts cannot log in with a password', async () => {
    const { body } = await request(app).post('/api/auth/demo');
    const user = await User.findById(body.user.id);
    const res = await request(app).post('/api/auth/login').send({ email: user.email, password: 'anything' });
    expect(res.status).toBe(401);
  });
});
