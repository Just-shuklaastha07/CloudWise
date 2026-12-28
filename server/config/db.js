const mongoose = require('mongoose');

async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) return false;
  await mongoose.connect(uri);
  return true;
}

module.exports = { connectDatabase };
