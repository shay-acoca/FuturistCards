import { describe, expect, test } from 'vitest';
import options from '../../../backend/data/card-options.json';
import showcase from '../../../backend/data/showcase.json';
import { buildVCard } from './vcard';
import { fileBase, initials, normalizeCard, socialLinks, toPayload } from './card';
import { validateCard, validateAccount } from './validate';
import { TEMPLATES } from './templates';
import { DICTIONARIES, translate } from '../i18n';

describe('card helpers', () => {
  test('normalizeCard fills every group', () => {
    const card = normalizeCard({ profile: { fullName: 'A B' } });
    expect(card.contact).toEqual({ email: '', phone: '', website: '' });
    expect(card.theme.font).toBe('sans');
  });

  test('toPayload keeps only fields the API accepts', () => {
    const payload = toPayload({ ...normalizeCard({ profile: { fullName: 'A B' } }), id: 'x', slug: 'y', views: 3, owner: 'z' });
    expect(Object.keys(payload).sort()).toEqual(['contact', 'profile', 'socials', 'template', 'theme', 'visibility']);
  });

  test('initials, file names and social links', () => {
    expect(initials('Noa Ben-Ami')).toBe('NB');
    expect(initials('')).toBe('·');
    expect(fileBase({ profile: { fullName: 'Zoë Ćwik' } })).toBe('Zoe-Cwik');
    expect(fileBase({ profile: { fullName: 'נועה' } })).toBe('card');
    expect(socialLinks({ socials: { github: 'maya', x: '' } })).toEqual([{ network: 'github', handle: 'maya', label: 'GitHub', url: 'https://github.com/maya' }]);
  });
});

describe('vCard', () => {
  test('escapes separators and includes the public link', () => {
    const vcard = buildVCard(
      { profile: { fullName: 'Leah Adler', company: 'Prism & Co; Studio', title: 'Director, Brand', bio: 'Line one\nline two' }, contact: { email: 'leah@example.com', phone: '+1 555 0103' } },
      'https://cards.example.com/c/leah-adler'
    );
    expect(vcard).toContain('N:Adler;Leah;;;');
    expect(vcard).toContain('ORG:Prism & Co\\; Studio');
    expect(vcard).toContain('TITLE:Director\\, Brand');
    expect(vcard).toContain('NOTE:Line one\\nline two');
    expect(vcard).toContain('URL;TYPE=card:https://cards.example.com/c/leah-adler');
    expect(vcard.startsWith('BEGIN:VCARD\r\nVERSION:3.0')).toBe(true);
    expect(vcard.endsWith('END:VCARD\r\n')).toBe(true);
  });
});

describe('client validation mirrors the API rules', () => {
  const base = normalizeCard({ profile: { fullName: 'Maya Ronen' } });
  test('accepts a valid card', () => expect(validateCard(base)).toEqual({}));
  test.each([
    ['profile.fullName', { profile: { ...base.profile, fullName: 'M' } }],
    ['contact.website', { contact: { ...base.contact, website: 'javascript:alert(1)' } }],
    ['profile.avatarUrl', { profile: { ...base.profile, avatarUrl: 'http://example.com/a.png' } }],
    ['contact.email', { contact: { ...base.contact, email: 'nope' } }],
    ['contact.phone', { contact: { ...base.contact, phone: 'call me' } }],
    ['socials.github', { socials: { ...base.socials, github: 'a/b' } }],
    ['theme.accent', { theme: { ...base.theme, accent: 'red' } }],
  ])('flags %s', (field, change) => {
    expect(validateCard({ ...base, ...change })).toHaveProperty([field]);
  });
  test('account forms', () => {
    expect(validateAccount({ name: 'A', email: 'x', password: 'short' }, 'register')).toEqual({
      name: { key: 'errors.tooShort', vars: { min: 2 } },
      email: { key: 'errors.email' },
      password: { key: 'errors.tooShort', vars: { min: 8 } },
    });
    expect(validateAccount({ email: 'a@b.co', password: 'x' }, 'login')).toEqual({});
  });
});

describe('shared data', () => {
  test('every template id of the API has a visual definition', () => {
    expect(Object.keys(TEMPLATES).sort()).toEqual([...options.templates].sort());
  });
  test('gallery cards use known templates and fictional contact details', () => {
    for (const card of showcase.cards) {
      expect(options.templates).toContain(card.template);
      expect(card.contact.email).toMatch(/@example\.com$/);
      expect(card.contact.phone).toMatch(/^\+1 555 01\d\d$/);
    }
  });
});

describe('translations', () => {
  const keys = Object.keys(DICTIONARIES.en);
  test.each(['fr', 'he'])('%s has exactly the English keys', (lang) => {
    expect(Object.keys(DICTIONARIES[lang]).sort()).toEqual([...keys].sort());
  });
  test.each(['fr', 'he'])('%s keeps every {placeholder}', (lang) => {
    for (const key of keys) {
      const vars = (DICTIONARIES.en[key].match(/\{\w+\}/g) || []).sort();
      expect((DICTIONARIES[lang][key].match(/\{\w+\}/g) || []).sort(), key).toEqual(vars);
    }
  });
  test('translate falls back to English and fills variables', () => {
    expect(translate('xx', 'card.views', { count: 3 })).toBe('3 views');
  });
});
