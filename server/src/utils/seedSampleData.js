const StudyTask = require('../models/StudyTask');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const Todo = require('../models/Todo');

function addDaysISO(offsetDays) {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function seedSampleDataForUser(userId) {
  const today = addDaysISO(0);
  const tomorrow = addDaysISO(1);
  const inTwoDays = addDaysISO(2);
  const inFourDays = addDaysISO(4);
  const inSevenDays = addDaysISO(7);
  const inTwelveDays = addDaysISO(12);

  const studyTasks = [
    {
      userId,
      subject: 'Data Structures',
      topic: 'Binary Search Trees & AVL Rotations',
      studyDate: today,
      startTime: '09:00',
      endTime: '10:30',
      notes: 'Review LL and LR rotations and solve 5 practice problems.',
      status: 'completed',
    },
    {
      userId,
      subject: 'Database Systems',
      topic: 'Normalization (3NF & BCNF)',
      studyDate: today,
      startTime: '16:00',
      endTime: '17:30',
      notes: 'Practice functional dependency decomposition exercises.',
      status: 'pending',
    },
    {
      userId,
      subject: 'Operating Systems',
      topic: 'CPU Scheduling & Deadlocks',
      studyDate: tomorrow,
      startTime: '10:00',
      endTime: '11:30',
      notes: 'Compare Round Robin turnaround time vs SJF.',
      status: 'pending',
    },
  ];

  const assignments = [
    {
      userId,
      subject: 'Database Systems',
      title: 'ER Diagram & Schema Migration Report',
      description: 'Convert relational schema into MongoDB collections with indexing rationale.',
      dueDate: inTwoDays,
      status: 'pending',
    },
    {
      userId,
      subject: 'Web Engineering',
      title: 'REST API Authentication Lab',
      description: 'Implement JWT auth and protected CRUD endpoints in Express.js.',
      dueDate: inFourDays,
      status: 'submitted',
    },
    {
      userId,
      subject: 'Linear Algebra',
      title: 'Eigenvalues Problem Set #4',
      description: 'Complete questions 1-12 from chapter 5.',
      dueDate: addDaysISO(-1),
      status: 'completed',
    },
  ];

  const exams = [
    {
      userId,
      subject: 'Data Structures & Algorithms',
      examDate: inSevenDays,
      startTime: '09:30',
      venue: 'Main Hall - Block B',
      notes: 'Closed book. Covers Trees, Graphs, and Dynamic Programming.',
    },
    {
      userId,
      subject: 'Database Systems',
      examDate: inTwelveDays,
      startTime: '14:00',
      venue: 'Room 304 - CS Wing',
      notes: 'Bring student ID card and non-programmable calculator.',
    },
  ];

  const todos = [
    {
      userId,
      title: 'Download past 3 years question papers for DSA',
      dueDate: today,
      priority: 'high',
      isCompleted: false,
    },
    {
      userId,
      title: 'Email lab partner about project slides',
      dueDate: tomorrow,
      priority: 'medium',
      isCompleted: false,
    },
    {
      userId,
      title: 'Organize lecture notes into subject folders',
      dueDate: inFourDays,
      priority: 'low',
      isCompleted: true,
    },
  ];

  await Promise.all([
    StudyTask.insertMany(studyTasks),
    Assignment.insertMany(assignments),
    Exam.insertMany(exams),
    Todo.insertMany(todos),
  ]);
}

module.exports = { seedSampleDataForUser, addDaysISO };
