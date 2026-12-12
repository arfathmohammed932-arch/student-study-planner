const mongoose = require('mongoose');

async function connectDB(uri, options = {}) {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_study_planner';
  await mongoose.connect(mongoUri, options);
  return mongoose.connection;
}

module.exports = { connectDB };
