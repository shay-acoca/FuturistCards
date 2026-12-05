const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const { ensureShowcase, SYSTEM_EMAIL } = require('../../lib/showcase');
const { app, config, describeDb, connectTestDb, dropTestDb } = require('../helpers');

describeDb('accounts', () => {
  beforeAll(connectTestDb);
  afterAll(dropTestDb);

  const account = { name: 'Ann Lee', email: 'ann@example.com', password: 'correct horse battery' };
  let token;

  test('register creates a user and ignores a role in the body', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...account, role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'Ann Lee', email: 'ann@example.com', isDemo: false });
    const stored = await User.findOne({ email: 'ann@example.com' }).select('+passwordHash');
    expect(stored.role).toBe('user');
    expect(stored.passwordHash).not.toContain('correct');
    token = res.body.token;
  });

  test('the same e-mail cannot register twice', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...account, email: 'ANN@example.com' });
    expect(res.status).toBe(409);
  });

  test('login succeeds with the right password only', async () => {
    const ok = await request(app).post('/api/auth/login').send({ email: account.email, password: account.password });
    expect(ok.status).toBe(200);
    expect(jwt.decode(ok.body.token).sub).toBe(ok.body.user.id);
    const bad = await request(app).post('/api/auth/login').send({ email: account.email, password: 'nope' });
    expect(bad.status).toBe(401);
    const unknown = await request(app).post('/api/auth/login').send({ email: 'who@example.com', password: 'nope' });
    expect(unknown.status).toBe(401);
    expect(unknown.body.message).toBe(bad.body.message);
  });

  test('operator payloads cannot log in', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: { $ne: null } });
    expect(res.status).toBe(400);
  });

  test('me needs a valid token and allows a name change', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set('Authorization', 'Bearer not.a.token')).status).toBe(401);
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.body.user.name).toBe('Ann Lee');
    const patched = await request(app).patch('/api/auth/me').set('Authorization', `Bearer ${token}`).send({ name: 'Ann L.', email: 'x@y.z' });
    expect(patched.body.user).toMatchObject({ name: 'Ann L.', email: 'ann@example.com' });
  });

  test('tokens signed with another algorithm or secret are refused', async () => {
    const user = await User.findOne({ email: 'ann@example.com' });
    const forged = jwt.sign({ sub: String(user._id) }, 'another-secret');
    expect((await request(app).get('/api/auth/me').set('Authorization', `Bearer ${forged}`)).status).toBe(401);
    const none = jwt.sign({ sub: String(user._id) }, null, { algorithm: 'none' });
    expect((await request(app).get('/api/auth/me').set('Authorization', `Bearer ${none}`)).status).toBe(401);
  });

  test('a version 1 account logs in and its hash moves to the new field', async () => {
    const legacyHash = await bcrypt.hash('OldPassword1!', 4);
    await User.collection.insertOne({ name: 'Old', email: 'old@example.com', password: legacyHash, role: 'business', isActive: true });
    const res = await request(app).post('/api/auth/login').send({ email: 'old@example.com', password: 'OldPassword1!' });
    expect(res.status).toBe(200);
    const raw = await User.collection.findOne({ email: 'old@example.com' });
    expect(raw.passwordHash).toBe(legacyHash);
    expect(raw.password).toBeUndefined();
  });

  test('the gallery system account can never sign in', async () => {
    await ensureShowcase();
    const system = await User.findOne({ email: SYSTEM_EMAIL });
    expect(system.isSystem).toBe(true);
    const token = jwt.sign({ sub: String(system._id) }, config.jwtSecret, { algorithm: 'HS256' });
    expect((await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`)).status).toBe(401);
  });
});
