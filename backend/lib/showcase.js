const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Card = require('../models/Card');
const data = require('../data/showcase.json');

const SYSTEM_EMAIL = 'showcase@system.futuristcards.app';

// Owner of the gallery cards. It has a random password nobody knows and the
// auth middleware refuses system accounts, so it can never sign in.
async function ensureSystemUser() {
  const existing = await User.findOne({ email: SYSTEM_EMAIL });
  if (existing) return existing;
  const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
  return User.create({ name: 'FuturistCards gallery', email: SYSTEM_EMAIL, passwordHash, isSystem: true });
}

// Upserts the gallery cards by slug. Safe to run on every start.
async function ensureShowcase({ log = () => {} } = {}) {
  const owner = await ensureSystemUser();
  const ops = data.cards.map((card) => ({
    updateOne: {
      filter: { slug: card.slug },
      update: {
        $set: { ...card, owner: owner._id, isShowcase: true, visibility: 'link', isDemo: false, expiresAt: null },
        $setOnInsert: { views: 0 },
      },
      upsert: true,
    },
  }));
  const result = await Card.bulkWrite(ops);
  log(`Showcase: ${data.cards.length} cards (${result.upsertedCount} created)`);
  return data.cards.length;
}

module.exports = { ensureShowcase, ensureSystemUser, SYSTEM_EMAIL, demoStarter: data.demoStarter };
