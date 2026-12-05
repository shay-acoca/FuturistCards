const rateLimit = require('express-rate-limit');

const common = { standardHeaders: 'draft-7', legacyHeaders: false };
const skipInTests = () => process.env.NODE_ENV === 'test' && !process.env.TEST_RATE_LIMITS;

const apiLimiter = rateLimit({ ...common, windowMs: 15 * 60 * 1000, limit: 600, skip: skipInTests });

const authLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skip: skipInTests,
  message: { message: 'Too many attempts. Try again in a few minutes.' },
});

// Each demo session creates a user and a card, so this one is tighter.
const demoLimiter = rateLimit({
  ...common,
  windowMs: 60 * 60 * 1000,
  limit: 12,
  skip: skipInTests,
  message: { message: 'Too many demo sessions from this network. Try again later.' },
});

const writeLimiter = rateLimit({
  ...common,
  windowMs: 60 * 1000,
  limit: 60,
  skip: skipInTests,
  message: { message: 'Slow down: too many changes in a minute.' },
});

module.exports = { apiLimiter, authLimiter, demoLimiter, writeLimiter };
