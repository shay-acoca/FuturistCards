// Reads and checks the environment once, so the rest of the code receives plain values.
const crypto = require('crypto');

const list = (value) =>
  String(value || '')
    .split(',')
    .map((item) => item.trim().replace(/\/$/, ''))
    .filter(Boolean);

function loadConfig(env = process.env) {
  const isProduction = env.NODE_ENV === 'production';
  const isTest = env.NODE_ENV === 'test';

  let jwtSecret = env.JWT_SECRET;
  if (!jwtSecret || jwtSecret.length < 32) {
    if (isProduction) {
      throw new Error('JWT_SECRET must be set to at least 32 characters in production');
    }
    // Development and tests get a random secret: tokens simply stop working after a restart.
    jwtSecret = crypto.randomBytes(48).toString('hex');
  }

  let corsPattern = null;
  if (env.CORS_ORIGIN_PATTERN) {
    try {
      corsPattern = new RegExp(env.CORS_ORIGIN_PATTERN);
    } catch {
      throw new Error('CORS_ORIGIN_PATTERN is not a valid regular expression');
    }
  }

  const clientOrigins = list(env.CLIENT_URL);
  if (!isProduction) clientOrigins.push('http://localhost:5173', 'http://localhost:4173');

  return {
    isProduction,
    isTest,
    port: Number(env.PORT) || 5001,
    mongoUri: env.MONGODB_URI || '',
    jwtSecret,
    clientOrigins,
    corsPattern,
    demoMode: env.DEMO_MODE !== 'false',
    trustProxy: env.TRUST_PROXY ? Number(env.TRUST_PROXY) || env.TRUST_PROXY : isProduction ? 1 : false,
  };
}

// For start-up logs: never print credentials.
function maskUri(uri) {
  if (!uri) return '(not set)';
  return uri.replace(/\/\/([^@/]+)@/, '//****:****@').replace(/\?.*$/, '');
}

module.exports = { loadConfig, maskUri, list };
