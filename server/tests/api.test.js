const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createApp } = require('../src/app');
const { connectDB } = require('../src/config/db');

let mongod;
let app;
let token;
let otherToken;

describe('Student Study Planner API', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create({
      instance: { launchTimeout: 60000 },
    });
    await connectDB(mongod.getUri());
    app = createApp();
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it('serves health check and rejects unauthenticated requests', async () => {
    const health = await request(app).get('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    const unauth = await request(app).get('/api/study-tasks');
    assert.equal(unauth.status, 401);
  });

  it('registers, logs in, seeds sample data, and rejects duplicates/bad passwords', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Arfath Student', email: 'arfath@example.com', password: 'password123' });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.token);
    assert.equal(reg.body.user.email, 'arfath@example.com');
    assert.equal(reg.body.user.passwordHash, undefined);
    token = reg.body.token;

    const dup = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Duplicate', email: 'arfath@example.com', password: 'password123' });
    assert.equal(dup.status, 409);

    const badLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'arfath@example.com', password: 'wrongpassword' });
    assert.equal(badLogin.status, 401);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'arfath@example.com', password: 'password123' });
    assert.equal(login.status, 200);
    assert.ok(login.body.token);

    const other = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other Student', email: 'other@example.com', password: 'password123' });
    otherToken = other.body.token;
  });

  it('performs full CRUD and isolation checks on study tasks', async () => {
    const invalidTime = await request(app)
      .post('/api/study-tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        subject: 'Physics',
        topic: 'Kinematics',
        studyDate: '2026-12-12',
        startTime: '14:00',
        endTime: '12:00',
      });
    assert.equal(invalidTime.status, 400);

    const created = await request(app)
      .post('/api/study-tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        subject: 'Physics',
        topic: 'Kinematics',
        studyDate: '2026-12-12',
        startTime: '09:00',
        endTime: '10:30',
        notes: 'Chapter 3 problems',
      });
    assert.equal(created.status, 201);
    const id = created.body.item.id;

    const updated = await request(app)
      .put(`/api/study-tasks/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ topic: 'Kinematics & Projectile Motion' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.item.topic, 'Kinematics & Projectile Motion');

    const toggled = await request(app)
      .patch(`/api/study-tasks/${id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(toggled.status, 200);
    assert.equal(toggled.body.item.status, 'completed');

    const filtered = await request(app)
      .get('/api/study-tasks?subject=Physics&status=completed')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.items.length, 1);

    const forbiddenUpdate = await request(app)
      .put(`/api/study-tasks/${id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ subject: 'Hacked' });
    assert.equal(forbiddenUpdate.status, 404);

    const extra = await request(app)
      .post('/api/study-tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ subject: 'Temp', studyDate: '2026-12-13' });
    const del = await request(app)
      .delete(`/api/study-tasks/${extra.body.item.id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(del.status, 200);
  });

  it('performs full CRUD on assignments, exams, todos, and aggregates dashboard', async () => {
    const assignment = await request(app)
      .post('/api/assignments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        subject: 'Algorithms',
        title: 'Graph Traversal Lab',
        description: 'Implement BFS and DFS',
        dueDate: '2026-12-15',
      });
    assert.equal(assignment.status, 201);
    const aid = assignment.body.item.id;

    const editedAssignment = await request(app)
      .put(`/api/assignments/${aid}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Graph Traversal Lab (Updated)' });
    assert.equal(editedAssignment.status, 200);

    const submitted = await request(app)
      .patch(`/api/assignments/${aid}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'submitted' });
    assert.equal(submitted.status, 200);
    assert.equal(submitted.body.item.status, 'submitted');

    const exam = await request(app)
      .post('/api/exams')
      .set('Authorization', `Bearer ${token}`)
      .send({
        subject: 'Algorithms',
        examDate: '2026-12-20',
        startTime: '10:00',
        venue: 'Hall A',
      });
    assert.equal(exam.status, 201);

    const examUpdate = await request(app)
      .put(`/api/exams/${exam.body.item.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ venue: 'Hall B' });
    assert.equal(examUpdate.status, 200);
    assert.equal(examUpdate.body.item.venue, 'Hall B');

    const todo = await request(app)
      .post('/api/todos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Revise BFS complexity',
        priority: 'high',
        dueDate: '2026-12-12',
      });
    assert.equal(todo.status, 201);

    const toggledTodo = await request(app)
      .patch(`/api/todos/${todo.body.item.id}/toggle`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(toggledTodo.status, 200);
    assert.equal(toggledTodo.body.item.isCompleted, true);

    const dashboard = await request(app)
      .get('/api/dashboard?today=2026-12-12')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(dashboard.status, 200);
    assert.equal(dashboard.body.stats.todaySessions, 1);
    assert.equal(dashboard.body.stats.upcomingExams, 1);
    assert.equal(dashboard.body.stats.completedTodos, 1);
    assert.equal(dashboard.body.subjectBreakdown[0].subject, 'Physics');
  });

  it('reports live MongoDB status, seeds sample data, and serves AI study coach modes', async () => {
    const seedRes = await request(app)
      .post('/api/auth/seed-sample')
      .set('Authorization', `Bearer ${otherToken}`);
    assert.equal(seedRes.status, 201);

    const sys = await request(app)
      .get('/api/system/status')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(sys.status, 200);
    assert.equal(sys.body.database.connected, true);
    assert.equal(sys.body.collections.length, 5);
    assert.ok(Array.isArray(sys.body.integrations));

    for (const mode of ['explain', 'flashcards', 'plan']) {
      const coach = await request(app)
        .post('/api/learning/ai-coach')
        .set('Authorization', `Bearer ${token}`)
        .send({ subject: 'Database Systems', topic: 'Normalization', mode });
      assert.equal(coach.status, 200);
      assert.equal(coach.body.source, 'built-in-engine');
    }
  });
});
