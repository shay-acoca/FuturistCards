const mongoose = require('mongoose');
const { createApp } = require('../app');
const { loadConfig } = require('../config/env');

const config = loadConfig({
  NODE_ENV: 'test',
  JWT_SECRET: 'test-secret-test-secret-test-secret-0123',
  CLIENT_URL: 'https://cards.example.com',
  CORS_ORIGIN_PATTERN: '^https://preview-[a-z0-9]+\\.example\\.com$',
});

const app = createApp(config);
const hasDb = !!process.env.MONGODB_TEST_URI && process.env.SKIP_DB_TESTS !== 'true';
const describeDb = hasDb ? describe : describe.skip;

// One database per test file, so files can run in any order.
async function connectTestDb() {
  const dbName = `fc-test-${process.env.JEST_WORKER_ID || 0}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  await mongoose.connect(process.env.MONGODB_TEST_URI, { dbName });
  await mongoose.model('User').syncIndexes();
  await mongoose.model('Card').syncIndexes();
}

async function dropTestDb() {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}

module.exports = { app, config, describeDb, connectTestDb, dropTestDb };
