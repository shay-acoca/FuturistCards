const { schemas } = require('../../lib/validation');
const { baseSlug, makeSlug } = require('../../lib/slug');
const { strip } = require('../../middleware/sanitize');
const { loadConfig, maskUri } = require('../../config/env');

const valid = (schema, value) => schema.validate(value, { abortEarly: false, stripUnknown: true });

describe('card validation', () => {
  const base = { profile: { fullName: 'Maya Ronen' } };

  test('accepts a minimal card and drops unknown fields', () => {
    const { error, value } = valid(schemas.createCard, { ...base, owner: 'x', views: 999, isShowcase: true });
    expect(error).toBeUndefined();
    expect(value).toEqual(base);
  });

  test('requires a full name on create but not on update', () => {
    expect(valid(schemas.createCard, {}).error).toBeDefined();
    expect(valid(schemas.updateCard, { theme: { accent: '#ffffff' } }).error).toBeUndefined();
  });

  test('rejects an empty update', () => {
    expect(valid(schemas.updateCard, {}).error).toBeDefined();
  });

  test.each([
    ['javascript: website', { contact: { website: 'javascript:alert(1)' } }],
    ['data: avatar', { profile: { fullName: 'A B', avatarUrl: 'data:image/png;base64,AAAA' } }],
    ['http avatar', { profile: { fullName: 'A B', avatarUrl: 'http://example.com/a.png' } }],
    ['bad accent', { theme: { accent: 'red' } }],
    ['unknown template', { template: 'neon' }],
    ['handle with a slash', { socials: { github: 'evil/../x' } }],
    ['phone with letters', { contact: { phone: 'call me' } }],
    ['public visibility', { visibility: 'public' }],
  ])('rejects %s', (_label, change) => {
    expect(valid(schemas.updateCard, change).error).toBeDefined();
  });

  test('strips a leading @ from social handles', () => {
    const { value } = valid(schemas.updateCard, { socials: { x: '@maya_r' } });
    expect(value.socials.x).toBe('maya_r');
  });

  test('register ignores a role field', () => {
    const { error, value } = valid(schemas.register, { name: 'Ann', email: 'ANN@Example.com', password: 'longpassword', role: 'admin' });
    expect(error).toBeUndefined();
    expect(value).toEqual({ name: 'Ann', email: 'ann@example.com', password: 'longpassword' });
  });

  test('login rejects operator objects', () => {
    expect(valid(schemas.login, { email: { $ne: null }, password: 'x' }).error).toBeDefined();
  });
});

describe('slugs', () => {
  test('builds a readable base and a random suffix', () => {
    expect(baseSlug('Noa Ben-Ami')).toBe('noa-ben-ami');
    expect(baseSlug('Zoë Ćwik')).toBe('zoe-cwik');
    expect(baseSlug('נועה')).toBe('card');
    expect(makeSlug('Maya Ronen')).toMatch(/^maya-ronen-[a-z0-9]{5}$/);
    expect(makeSlug('Maya Ronen')).not.toBe(makeSlug('Maya Ronen'));
  });
});

describe('sanitize', () => {
  test('removes operator and dotted keys at any depth', () => {
    expect(strip({ a: { $gt: 1, b: [{ 'c.d': 1, e: 2 }] }, $where: 'x' })).toEqual({ a: { b: [{ e: 2 }] } });
  });
});

describe('config', () => {
  test('refuses a short JWT secret in production', () => {
    expect(() => loadConfig({ NODE_ENV: 'production', JWT_SECRET: 'short' })).toThrow(/JWT_SECRET/);
  });

  test('parses the origin list and masks credentials', () => {
    const config = loadConfig({ NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(40), CLIENT_URL: 'https://a.example.com/, https://b.example.com' });
    expect(config.clientOrigins).toEqual(['https://a.example.com', 'https://b.example.com']);
    expect(maskUri('mongodb+srv://user:secret@cluster0.example.net/db?retryWrites=true')).toBe('mongodb+srv://****:****@cluster0.example.net/db');
  });
});
