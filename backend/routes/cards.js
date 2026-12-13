const express = require('express');
const mongoose = require('mongoose');
const Card = require('../models/Card');
const options = require('../data/card-options.json');
const asyncRoute = require('../lib/asyncRoute');
const { makeSlug } = require('../lib/slug');
const { schemas, validate } = require('../lib/validation');
const { writeLimiter } = require('../middleware/rateLimits');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Sub-documents are merged field by field so a PATCH of theme.accent keeps theme.font.
function applyChanges(card, body) {
  for (const key of ['theme', 'profile', 'contact', 'socials']) {
    if (body[key]) for (const [field, value] of Object.entries(body[key])) card.set(`${key}.${field}`, value);
  }
  if (body.template) card.template = body.template;
  if (body.visibility) card.visibility = body.visibility;
}

async function createWithUniqueSlug(doc) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await Card.create({ ...doc, slug: makeSlug(doc.profile.fullName) });
    } catch (error) {
      if (error.code !== 11000 || !error.keyPattern?.slug) throw error;
    }
  }
  throw new Error('Could not create a unique link for this card');
}

module.exports = function cardRoutes(config, requireUser) {
  const router = express.Router();

  // Cards of the signed-in owner only; anything else answers 404 so ids cannot be probed.
  const loadOwnCard = asyncRoute(async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Card not found' });
    const card = await Card.findOne({ _id: req.params.id, owner: req.user._id });
    if (!card) return res.status(404).json({ message: 'Card not found' });
    req.card = card;
    return next();
  });

  const checkLimit = asyncRoute(async (req, res, next) => {
    const limit = req.user.isDemo ? options.limits.demoCards : options.limits.userCards;
    if ((await Card.countDocuments({ owner: req.user._id })) >= limit) {
      return res.status(429).json({ message: `You can keep up to ${limit} cards${req.user.isDemo ? ' in the demo' : ''}.` });
    }
    return next();
  });

  // Public gallery: curated sample cards only. User cards are reachable by link, never listed.
  router.get(
    '/showcase',
    validate(schemas.listQuery, 'query'),
    asyncRoute(async (req, res) => {
      const { template, q } = req.validQuery;
      const filter = { isShowcase: true };
      if (template) filter.template = template;
      if (q) {
        const rx = new RegExp(escapeRegex(q), 'i');
        filter.$or = [{ 'profile.fullName': rx }, { 'profile.title': rx }, { 'profile.company': rx }];
      }
      const cards = await Card.find(filter).sort({ updatedAt: -1 }).limit(48);
      res.json({ cards: cards.map((c) => c.toPublic()) });
    })
  );

  router.get(
    '/s/:slug',
    asyncRoute(async (req, res) => {
      const slug = String(req.params.slug).toLowerCase();
      if (!/^[a-z0-9-]{1,60}$/.test(slug)) return res.status(404).json({ message: 'Card not found' });
      const now = new Date();
      const filter = { slug, visibility: 'link', $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] };
      // ?preview=1 is sent by the studio so the owner's own checks do not count as views.
      const card =
        req.query.preview === '1'
          ? await Card.findOne(filter)
          : await Card.findOneAndUpdate(filter, { $inc: { views: 1 } }, { returnDocument: 'after' });
      if (!card) return res.status(404).json({ message: 'Card not found' });
      return res.json({ card: card.toPublic() });
    })
  );

  router.get(
    '/mine',
    requireUser,
    asyncRoute(async (req, res) => {
      const cards = await Card.find({ owner: req.user._id }).sort({ updatedAt: -1 });
      res.json({ cards: cards.map((c) => c.toOwner()), limit: req.user.isDemo ? options.limits.demoCards : options.limits.userCards });
    })
  );

  router.post(
    '/',
    requireUser,
    writeLimiter,
    validate(schemas.createCard),
    checkLimit,
    asyncRoute(async (req, res) => {
      const card = await createWithUniqueSlug({
        ...req.body,
        owner: req.user._id,
        isDemo: req.user.isDemo,
        expiresAt: req.user.isDemo ? req.user.expiresAt : null,
      });
      res.status(201).json({ card: card.toOwner() });
    })
  );

  router.get('/:id', requireUser, loadOwnCard, (req, res) => res.json({ card: req.card.toOwner() }));

  router.patch(
    '/:id',
    requireUser,
    writeLimiter,
    loadOwnCard,
    validate(schemas.updateCard),
    asyncRoute(async (req, res) => {
      applyChanges(req.card, req.body);
      await req.card.save();
      res.json({ card: req.card.toOwner() });
    })
  );

  router.post(
    '/:id/duplicate',
    requireUser,
    writeLimiter,
    loadOwnCard,
    checkLimit,
    asyncRoute(async (req, res) => {
      const source = req.card.toObject();
      const copy = await createWithUniqueSlug({
        template: source.template,
        theme: source.theme,
        profile: source.profile,
        contact: source.contact,
        socials: source.socials,
        visibility: 'private',
        owner: req.user._id,
        isDemo: req.user.isDemo,
        expiresAt: req.user.isDemo ? req.user.expiresAt : null,
      });
      res.status(201).json({ card: copy.toOwner() });
    })
  );

  router.delete(
    '/:id',
    requireUser,
    writeLimiter,
    loadOwnCard,
    asyncRoute(async (req, res) => {
      await req.card.deleteOne();
      res.status(204).end();
    })
  );

  return router;
};
