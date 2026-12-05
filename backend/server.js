require('dotenv').config();
const mongoose = require('mongoose');
const { createApp } = require('./app');
const { loadConfig, maskUri } = require('./config/env');
const { ensureShowcase } = require('./lib/showcase');

async function main() {
  const config = loadConfig();
  console.log('FuturistCards API');
  console.log(`  NODE_ENV: ${process.env.NODE_ENV || 'development'}`);
  console.log(`  MONGODB_URI: ${maskUri(config.mongoUri)}`);
  console.log(`  Allowed origins: ${config.clientOrigins.join(', ') || '(none)'}${config.corsPattern ? ` + ${config.corsPattern}` : ''}`);
  console.log(`  Demo mode: ${config.demoMode}`);

  const app = createApp(config);
  app.listen(config.port, () => console.log(`API listening on port ${config.port}`));

  if (!config.mongoUri) {
    console.warn('MONGODB_URI is not set: only /api/health will answer.');
    return;
  }
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 15000 });
    console.log('MongoDB connected');
    await mongoose.model('User').syncIndexes();
    await mongoose.model('Card').syncIndexes();
    await ensureShowcase({ log: console.log });
  } catch (error) {
    // The message never contains the password: the driver reports host and reason only.
    console.error(`MongoDB start-up failed: ${error.message}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
