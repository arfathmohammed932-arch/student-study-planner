const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const studyTaskRoutes = require('./routes/studyTaskRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const examRoutes = require('./routes/examRoutes');
const todoRoutes = require('./routes/todoRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const systemRoutes = require('./routes/systemRoutes');
const learningRoutes = require('./routes/learningRoutes');
const { errorHandler } = require('./middleware/errorHandler');

function parseAllowedOrigins() {
  const raw = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function createApp() {
  const app = express();
  const allowedOrigins = parseAllowedOrigins();

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'student-study-planner-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/study-tasks', studyTaskRoutes);
  app.use('/api/assignments', assignmentRoutes);
  app.use('/api/exams', examRoutes);
  app.use('/api/todos', todoRoutes);
  app.use('/api/system', systemRoutes);
  app.use('/api/learning', learningRoutes);

  const clientDistPath = path.join(__dirname, '..', '..', 'client', 'dist');
  if (process.env.SERVE_CLIENT === 'true' && fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      return res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use((_req, res) => {
    res.status(404).json({ message: 'API endpoint not found' });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
