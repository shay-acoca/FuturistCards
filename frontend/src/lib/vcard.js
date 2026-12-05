import { normalizeCard, socialLinks } from './card';

// vCard 3.0 is the version every phone contacts app imports.
const escape = (value) => String(value || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

export function buildVCard(card, url) {
  const c = normalizeCard(card);
  const { fullName, title, company, bio, location } = c.profile;
  const parts = fullName.trim().split(/\s+/);
  const last = parts.length > 1 ? parts.pop() : '';
  const first = parts.join(' ');
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${escape(last)};${escape(first)};;;`, `FN:${escape(fullName)}`];
  if (company) lines.push(`ORG:${escape(company)}`);
  if (title) lines.push(`TITLE:${escape(title)}`);
  if (c.contact.phone) lines.push(`TEL;TYPE=CELL:${escape(c.contact.phone)}`);
  if (c.contact.email) lines.push(`EMAIL;TYPE=INTERNET:${escape(c.contact.email)}`);
  if (c.contact.website) lines.push(`URL:${escape(c.contact.website)}`);
  if (url) lines.push(`URL;TYPE=card:${escape(url)}`);
  if (location) lines.push(`ADR;TYPE=WORK:;;;${escape(location)};;;`);
  for (const link of socialLinks(c)) lines.push(`X-SOCIALPROFILE;TYPE=${link.network}:${escape(link.url)}`);
  if (bio) lines.push(`NOTE:${escape(bio)}`);
  lines.push('END:VCARD');
  return lines.join('\r\n') + '\r\n';
}

export function downloadBlob(blob, filename) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
