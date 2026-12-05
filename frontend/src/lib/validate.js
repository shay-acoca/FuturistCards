// Mirrors the API's Joi rules so mistakes show next to the field before publishing.
const URL_RX = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
const HTTPS_RX = /^https:\/\/[^\s/$.?#].[^\s]*$/i;
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RX = /^[+()\d\s.-]{6,24}$/;
const HANDLE_RX = /^@?[A-Za-z0-9_.-]{1,60}$/;
const COLOR_RX = /^#[0-9a-fA-F]{6}$/;

const LIMITS = { fullName: 80, title: 80, company: 80, bio: 280, location: 80 };

export function validateCard(card) {
  const errors = {};
  const { profile, contact, socials, theme } = card;
  const name = profile.fullName.trim();
  if (!name) errors['profile.fullName'] = { key: 'errors.required' };
  else if (name.length < 2) errors['profile.fullName'] = { key: 'errors.tooShort', vars: { min: 2 } };
  for (const [field, max] of Object.entries(LIMITS)) {
    if ((profile[field] || '').trim().length > max) errors[`profile.${field}`] = { key: 'errors.tooLong', vars: { max } };
  }
  if (profile.avatarUrl && !HTTPS_RX.test(profile.avatarUrl.trim())) errors['profile.avatarUrl'] = { key: 'errors.httpsUrl' };
  if (contact.email && !EMAIL_RX.test(contact.email.trim())) errors['contact.email'] = { key: 'errors.email' };
  if (contact.phone && !PHONE_RX.test(contact.phone.trim())) errors['contact.phone'] = { key: 'errors.phone' };
  if (contact.website && !URL_RX.test(contact.website.trim())) errors['contact.website'] = { key: 'errors.url' };
  for (const [network, handle] of Object.entries(socials)) {
    if (handle && !HANDLE_RX.test(handle.trim())) errors[`socials.${network}`] = { key: 'errors.handle' };
  }
  if (!COLOR_RX.test(theme.accent)) errors['theme.accent'] = { key: 'errors.color' };
  return errors;
}

export function validateAccount({ name, email, password }, mode) {
  const errors = {};
  if (mode === 'register' && (!name || name.trim().length < 2)) errors.name = { key: 'errors.tooShort', vars: { min: 2 } };
  if (!EMAIL_RX.test((email || '').trim())) errors.email = { key: 'errors.email' };
  if (mode === 'register' ? (password || '').length < 8 : !password) {
    errors.password = mode === 'register' ? { key: 'errors.tooShort', vars: { min: 8 } } : { key: 'errors.required' };
  }
  return errors;
}
