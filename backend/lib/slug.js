const crypto = require('crypto');

function baseSlug(name) {
  const base = String(name || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '');
  return base || 'card';
}

// "Maya Ronen" -> "maya-ronen-k3x9q". The random part keeps links unguessable
// and unique; names in other scripts (Hebrew, Russian) fall back to "card-…".
function makeSlug(name) {
  const suffix = crypto.randomBytes(4).readUInt32BE(0).toString(36).padStart(5, '0').slice(-5);
  return `${baseSlug(name)}-${suffix}`;
}

module.exports = { baseSlug, makeSlug };
