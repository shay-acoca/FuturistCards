const request = require('supertest');
const { app } = require('../helpers');

// These run without a database.
describe('API without a database', () => {
  test('health reports the database state', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', database: 'disconnected', demoMode: true });
  });

  test('data routes answer 503 instead of hanging', async () => {
    const res = await request(app).get('/api/cards/showcase');
    expect(res.status).toBe(503);
  });

  test('unknown routes answer JSON 404', async () => {
    const res = await request(app).get('/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Not found');
  });

  test('CORS allows configured origins and the preview pattern only', async () => {
    const ok = await request(app).get('/api/health').set('Origin', 'https://cards.example.com');
    expect(ok.headers['access-control-allow-origin']).toBe('https://cards.example.com');
    const preview = await request(app).get('/api/health').set('Origin', 'https://preview-abc123.example.com');
    expect(preview.headers['access-control-allow-origin']).toBe('https://preview-abc123.example.com');
    const other = await request(app).get('/api/health').set('Origin', 'https://evil.example.org');
    expect(other.headers['access-control-allow-origin']).toBeUndefined();
  });

  test('security headers are set and x-powered-by is hidden', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  test('invalid JSON answers 400 without a stack trace', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).not.toMatch(/at .*\.js/);
  });
});
