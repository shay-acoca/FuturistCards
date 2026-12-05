const jwt = require('jsonwebtoken');
const User = require('../models/User');

const ALGORITHM = 'HS256';

function signToken(user, secret) {
  // Demo tokens end with the demo session; accounts stay signed in for a week.
  const expiresIn = user.isDemo ? '24h' : '7d';
  return jwt.sign({ sub: String(user._id), demo: !!user.isDemo }, secret, { algorithm: ALGORITHM, expiresIn });
}

function readToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : null;
}

function authenticate(secret, { required }) {
  return async (req, res, next) => {
    const token = readToken(req);
    if (!token) {
      if (!required) return next();
      return res.status(401).json({ message: 'Sign in or start a demo session first.' });
    }
    try {
      const payload = jwt.verify(token, secret, { algorithms: [ALGORITHM] });
      const user = await User.findById(payload.sub);
      // The TTL monitor runs about once a minute, so check the date as well.
      if (!user || user.isSystem || (user.expiresAt && user.expiresAt <= new Date())) {
        return res.status(401).json({ message: 'Your session has ended. Sign in or start a new demo.' });
      }
      req.user = user;
      return next();
    } catch (error) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Your session has ended. Sign in or start a new demo.' });
      }
      return next(error);
    }
  };
}

module.exports = { signToken, authenticate, ALGORITHM };
