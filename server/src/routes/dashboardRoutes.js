const express = require('express');
const StudyTask = require('../models/StudyTask');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const Todo = require('../models/Todo');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../utils/crudHelpers');

const router = express.Router();
router.use(requireAuth);

function getLocalTodayISO() {
  const dt = new Date();
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const today = req.query.today || getLocalTodayISO();

    const [
      todayStudyTasks,
      allStudyTasks,
      allAssignments,
      upcomingExams,
      activeTodos,
      completedTodosCount,
    ] = await Promise.all([
      StudyTask.find({ userId, studyDate: today }).sort({ startTime: 1, createdAt: -1 }),
      StudyTask.find({ userId }),
      Assignment.find({ userId }).sort({ dueDate: 1 }),
      Exam.find({ userId, examDate: { $gte: today } })
        .sort({ examDate: 1, startTime: 1 })
        .limit(5),
      Todo.find({ userId, isCompleted: false })
        .sort({ dueDate: 1, createdAt: -1 })
        .limit(8),
      Todo.countDocuments({ userId, isCompleted: true }),
    ]);

    const completedStudyTasks = allStudyTasks.filter((t) => t.status === 'completed').length;
    const pendingAssignmentsCount = allAssignments.filter((a) => a.status === 'pending').length;
    const submittedAssignmentsCount = allAssignments.filter((a) => a.status === 'submitted').length;
    const completedAssignmentsCount = allAssignments.filter((a) => a.status === 'completed').length;
    const upcomingAssignments = allAssignments.filter((a) => a.status !== 'completed').slice(0, 6);

    const subjectMap = new Map();
    for (const task of allStudyTasks) {
      const key = task.subject.trim();
      const entry = subjectMap.get(key) || { subject: key, total: 0, completed: 0 };
      entry.total += 1;
      if (task.status === 'completed') entry.completed += 1;
      subjectMap.set(key, entry);
    }
    const subjectBreakdown = Array.from(subjectMap.values()).sort((a, b) => b.total - a.total);

    res.json({
      today,
      stats: {
        todaySessions: todayStudyTasks.length,
        totalStudyTasks: allStudyTasks.length,
        completedStudyTasks,
        pendingAssignments: pendingAssignmentsCount,
        submittedAssignments: submittedAssignmentsCount,
        completedAssignments: completedAssignmentsCount,
        totalAssignments: allAssignments.length,
        upcomingExams: upcomingExams.length,
        activeTodos: activeTodos.length,
        completedTodos: completedTodosCount,
      },
      subjectBreakdown,
      todayStudyTasks,
      upcomingAssignments,
      upcomingExams,
      activeTodos,
    });
  })
);

module.exports = router;
