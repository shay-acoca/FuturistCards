import options from '../../../backend/data/card-options.json';

export const OPTIONS = options;

export const EMPTY_CARD = {
  template: 'aurora',
  theme: { accent: options.accents[0], font: 'sans', layout: 'left' },
  profile: { fullName: '', title: '', company: '', bio: '', location: '', avatarUrl: '' },
  contact: { email: '', phone: '', website: '' },
  socials: { linkedin: '', github: '', x: '', instagram: '' },
  visibility: 'link',
};

// Fills every missing field so components never have to guard against undefined.
export function normalizeCard(card = {}) {
  return {
    ...EMPTY_CARD,
    ...card,
    theme: { ...EMPTY_CARD.theme, ...card.theme },
    profile: { ...EMPTY_CARD.profile, ...card.profile },
    contact: { ...EMPTY_CARD.contact, ...card.contact },
    socials: { ...EMPTY_CARD.socials, ...card.socials },
  };
}

// Only the fields the API accepts.
export function toPayload(card) {
  const c = normalizeCard(card);
  return { template: c.template, theme: c.theme, profile: c.profile, contact: c.contact, socials: c.socials, visibility: c.visibility };
}

export function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '·';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export const SOCIALS = {
  linkedin: { label: 'LinkedIn', url: (h) => `https://www.linkedin.com/in/${h}` },
  github: { label: 'GitHub', url: (h) => `https://github.com/${h}` },
  x: { label: 'X', url: (h) => `https://x.com/${h}` },
  instagram: { label: 'Instagram', url: (h) => `https://www.instagram.com/${h}` },
};

export function socialLinks(card) {
  return Object.entries(normalizeCard(card).socials)
    .filter(([, handle]) => handle)
    .map(([network, handle]) => ({ network, handle, label: SOCIALS[network].label, url: SOCIALS[network].url(encodeURIComponent(handle)) }));
}

export function displayWebsite(url) {
  return String(url || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
}

export function publicUrl(slug, origin = typeof window !== 'undefined' ? window.location.origin : '') {
  return `${origin}/c/${slug}`;
}

export function fileBase(card) {
  return (
    String(card?.profile?.fullName || 'card')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'card'
  );
}
