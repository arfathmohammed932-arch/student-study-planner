const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const StudyTask = require('../models/StudyTask');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const Todo = require('../models/Todo');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../utils/crudHelpers');

const router = express.Router();
router.use(requireAuth);

router.get(
  '/status',
  asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const conn = mongoose.connection;

    const [
      userStudyTasks,
      userAssignments,
      userExams,
      userTodos,
      totalUsers,
      totalStudyTasks,
      totalAssignments,
      totalExams,
      totalTodos,
    ] = await Promise.all([
      StudyTask.countDocuments({ userId }),
      Assignment.countDocuments({ userId }),
      Exam.countDocuments({ userId }),
      Todo.countDocuments({ userId }),
      User.countDocuments({}),
      StudyTask.countDocuments({}),
      Assignment.countDocuments({}),
      Exam.countDocuments({}),
      Todo.countDocuments({}),
    ]);

    res.json({
      database: {
        connected: conn.readyState === 1,
        readyState: conn.readyState,
        name: conn.name || 'student_study_planner',
        host: conn.host || '127.0.0.1',
        port: conn.port || 27017,
      },
      collections: [
        { sqlTable: 'users', collection: 'users', userCount: 1, totalCount: totalUsers },
        { sqlTable: 'study_tasks', collection: 'studytasks', userCount: userStudyTasks, totalCount: totalStudyTasks },
        { sqlTable: 'assignments', collection: 'assignments', userCount: userAssignments, totalCount: totalAssignments },
        { sqlTable: 'exams', collection: 'exams', userCount: userExams, totalCount: totalExams },
        { sqlTable: 'todos', collection: 'todos', userCount: userTodos, totalCount: totalTodos },
      ],
      integrations: [
        {
          id: 'gemini',
          name: 'Google Gemini AI Tutor',
          envVar: 'GEMINI_API_KEY',
          configured: Boolean(process.env.GEMINI_API_KEY),
          requiresKey: true,
          purpose: 'Generates topic explanations, flashcards, and study plans for students',
          docsUrl: 'https://aistudio.google.com/apikey',
        },
        {
          id: 'youtube',
          name: 'YouTube Data API v3',
          envVar: 'YOUTUBE_API_KEY',
          configured: Boolean(process.env.YOUTUBE_API_KEY),
          requiresKey: true,
          purpose: 'Searches educational video lectures by subject and topic',
          docsUrl: 'https://console.cloud.google.com/apis/library/youtube.googleapis.com',
        },
        {
          id: 'wikipedia',
          name: 'Wikipedia REST Summary API',
          envVar: 'No key required',
          configured: true,
          requiresKey: false,
          purpose: 'Instant concept summaries and quick study notes',
          docsUrl: 'https://en.wikipedia.org/api/rest_v1/',
        },
        {
          id: 'openlibrary',
          name: 'Open Library Books API',
          envVar: 'No key required',
          configured: true,
          requiresKey: false,
          purpose: 'Recommended academic textbooks and reference authors',
          docsUrl: 'https://openlibrary.org/developers/api',
        },
        {
          id: 'dictionary',
          name: 'Free Dictionary API',
          envVar: 'No key required',
          configured: true,
          requiresKey: false,
          purpose: 'Academic terminology definitions and examples',
          docsUrl: 'https://dictionaryapi.dev/',
        },
      ],
    });
  })
);

module.exports = router;
