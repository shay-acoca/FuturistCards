const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const { authenticate } = require('./middleware/auth');
const { sanitizeInput } = require('./middleware/sanitize');
const { apiLimiter } = require('./middleware/rateLimits');
const { notFound, errorHandler } = require('./middleware/errors');
const authRoutes = require('./routes/auth');
const cardRoutes = require('./routes/cards');

const startedAt = Date.now();

function corsOptions(config) {
  return {
    origin(origin, callback) {
      // Requests without an Origin header (curl, health checks) are not browser cross-origin calls.
      if (!origin) return callback(null, true);
      const allowed = config.clientOrigins.includes(origin) || (config.corsPattern && config.corsPattern.test(origin));
      return callback(null, allowed);
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  };
}

function createApp(config) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  // The "simple" parser never builds nested objects from ?a[b]=c.
  app.set('query parser', 'simple');

  app.use(helmet());
  app.use(cors(corsOptions(config)));
  app.use(compression());
  app.use(express.json({ limit: '32kb' }));
  app.use(sanitizeInput);
  if (!config.isTest) app.use(morgan(config.isProduction ? 'combined' : 'dev'));

  app.get('/', (req, res) => res.json({ name: 'FuturistCards API', health: '/api/health' }));
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      demoMode: config.demoMode,
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    });
  });

  // Everything below needs the database; answer clearly instead of hanging when it is down.
  app.use('/api', (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'The database is not reachable right now. Try again in a minute.' });
    }
    return next();
  });

  const requireUser = authenticate(config.jwtSecret, { required: true });
  app.use('/api', apiLimiter);
  app.use('/api/auth', authRoutes(config, requireUser));
  app.use('/api/cards', cardRoutes(config, requireUser));

  app.use('/api', notFound);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
