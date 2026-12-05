// Upserts the gallery cards. The API also does this on every start.
require('dotenv').config();
const mongoose = require('mongoose');
const { ensureShowcase } = require('../lib/showcase');

(async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(process.env.MONGODB_URI);
  await ensureShowcase({ log: console.log });
  await mongoose.disconnect();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
