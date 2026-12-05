const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Card = require('../models/Card');
const asyncRoute = require('../lib/asyncRoute');
const { makeSlug } = require('../lib/slug');
const { demoStarter } = require('../lib/showcase');
const { schemas, validate, check } = require('../lib/validation');
const { signToken } = require('../middleware/auth');
const { authLimiter, demoLimiter } = require('../middleware/rateLimits');

const DEMO_TTL_MS = 24 * 60 * 60 * 1000;
// Compared against when the e-mail is unknown, so both paths take the same time.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

module.exports = function authRoutes(config, requireUser) {
  const router = express.Router();
  const session = (user) => ({ token: signToken(user, config.jwtSecret), user: user.toPublic() });

  router.post(
    '/register',
    authLimiter,
    validate(schemas.register),
    asyncRoute(async (req, res) => {
      const { name, email, password } = req.body;
      if (await User.exists({ email })) {
        return res.status(409).json({ message: 'An account already uses this e-mail.' });
      }
      // Only these three fields are read: a "role" in the body is ignored.
      const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
      return res.status(201).json(session(user));
    })
  );

  router.post(
    '/login',
    authLimiter,
    validate(schemas.login),
    asyncRoute(async (req, res) => {
      const { email, password } = req.body;
      // $ne rather than false: version 1 accounts have no isDemo field at all.
      const user = await User.findOne({ email, isDemo: { $ne: true }, isSystem: { $ne: true } }).select('+passwordHash +password');
      const hash = user?.passwordHash || user?.password || DUMMY_HASH;
      const ok = await bcrypt.compare(password, hash);
      if (!user || !ok) return res.status(401).json({ message: 'Wrong e-mail or password.' });

      if (!user.passwordHash && user.password) {
        // Version 1 account: move the hash to the new field once.
        user.passwordHash = user.password;
        user.password = undefined;
        await user.save();
      }
      return res.json(session(user));
    })
  );

  // A private sandbox per visitor: a temporary user with one starter card.
  // Everything is deleted by MongoDB 24 hours later, so visitors never share data.
  // A visitor who designed a card before starting the demo sends it as { card }
  // and it becomes the starter card.
  router.post(
    '/demo',
    demoLimiter,
    asyncRoute(async (req, res) => {
      if (!config.demoMode) return res.status(403).json({ message: 'The demo is turned off on this server.' });
      let starter = demoStarter;
      if (req.body && req.body.card) {
        const { value, problem } = check(schemas.createCard, req.body.card);
        if (problem) return res.status(400).json(problem);
        starter = value;
      }
      const expiresAt = new Date(Date.now() + DEMO_TTL_MS);
      const id = crypto.randomBytes(6).toString('hex');
      const user = await User.create({
        name: 'Demo visitor',
        email: `demo-${id}@demo.futuristcards.app`,
        isDemo: true,
        expiresAt,
      });
      const card = await Card.create({
        ...starter,
        owner: user._id,
        slug: makeSlug(starter.profile.fullName),
        isDemo: true,
        expiresAt,
      });
      return res.status(201).json({ ...session(user), starterCardId: String(card._id) });
    })
  );

  router.get('/me', requireUser, (req, res) => res.json({ user: req.user.toPublic() }));

  router.patch(
    '/me',
    requireUser,
    validate(schemas.updateMe),
    asyncRoute(async (req, res) => {
      req.user.name = req.body.name;
      await req.user.save();
      res.json({ user: req.user.toPublic() });
    })
  );

  return router;
};
