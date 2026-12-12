require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { createApp } = require('./app');
const { connectDB } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

async function startLocalFallbackMongo() {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  const dbPath = path.join(__dirname, '..', '.mongodb-data');
  fs.mkdirSync(dbPath, { recursive: true });
  const mongod = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: 'wiredTiger',
      launchTimeout: 60000,
    },
  });
  return mongod.getUri();
}

async function initDatabase() {
  const configuredUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_study_planner';

  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const uri = await startLocalFallbackMongo();
    await connectDB(uri);
    console.log(`Connected to local embedded MongoDB (${uri})`);
    return;
  }

  try {
    await connectDB(configuredUri, { serverSelectionTimeoutMS: 2500 });
    console.log('Connected to MongoDB');
  } catch (err) {
    if (process.env.AUTO_MEMORY_FALLBACK === 'false') {
      throw err;
    }
    console.warn(`Could not reach ${configuredUri} (${err.message}). Starting embedded MongoDB with local storage...`);
    const fallbackUri = await startLocalFallbackMongo();
    await connectDB(fallbackUri);
    console.log(`Connected to local embedded MongoDB (${fallbackUri})`);
  }
}

async function start() {
  await initDatabase();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
