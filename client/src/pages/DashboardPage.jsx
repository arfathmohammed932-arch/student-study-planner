import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  CheckSquare,
  ClipboardList,
  Clock,
  Database,
  GraduationCap,
  MapPin,
  Plus,
  Sparkles,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { PomodoroTimer } from '../components/PomodoroTimer';
import { formatCountdown, formatDate, formatTimeRange, getTodayISO } from '../utils/dateUtils';

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [seeding, setSeeding] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const today = getTodayISO();
      const res = await apiRequest(`/dashboard?today=${today}`);
      setData(res);
    } catch (err) {
      setError(err.message || 'Could not load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSeedSample = async () => {
    setSeeding(true);
    try {
      await apiRequest('/auth/seed-sample', { method: 'POST' });
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to add sample data');
    } finally {
      setSeeding(false);
    }
  };

  const toggleStudyTask = async (id) => {
    await apiRequest(`/study-tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({}) });
    await loadDashboard();
  };

  const toggleTodo = async (id) => {
    await apiRequest(`/todos/${id}/toggle`, { method: 'PATCH', body: JSON.stringify({}) });
    await loadDashboard();
  };

  const stats = data?.stats || {};
  const subjectBreakdown = data?.subjectBreakdown || [];
  const hasAnyData =
    (stats.totalStudyTasks || 0) +
      (stats.totalAssignments || 0) +
      (stats.upcomingExams || 0) +
      (stats.activeTodos || 0) +
      (stats.completedTodos || 0) >
    0;

  return (
    <div>
      <section className="hero-banner">
        <div>
          <div className="hero-eyebrow">
            <GraduationCap size={14} /> Academic Workspace &bull; {formatDate(getTodayISO())}
          </div>
          <h1 className="hero-title">Welcome back, {user?.name?.split(' ')[0] || 'Student'}</h1>
          <p className="hero-sub">
            Plan daily study sessions, monitor assignment deadlines, track exam countdowns, and stay focused.
          </p>
        </div>

        <div className="hero-actions">
          <Link to="/study-tasks" className="btn btn-hero-glass btn-sm">
            <Plus size={15} /> Plan Session
          </Link>
          <Link to="/system-hub" className="btn btn-hero-glass btn-sm">
            <Database size={15} /> System &amp; DB
          </Link>
          <button
            type="button"
            className="btn btn-hero-accent btn-sm"
            onClick={handleSeedSample}
            disabled={seeding}
          >
            <Sparkles size={15} />
            {seeding ? 'Populating...' : hasAnyData ? 'Add Sample Data' : 'Load Sample Data'}
          </button>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">
          <div className="card-body" style={{ color: 'var(--text-muted)' }}>
            Loading your academic workspace...
          </div>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Today&apos;s Sessions</div>
                <div className="stat-value">{stats.todaySessions ?? 0}</div>
                <div className="stat-foot">
                  {stats.completedStudyTasks ?? 0} / {stats.totalStudyTasks ?? 0} study tasks done
                </div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                <BookOpen size={20} />
              </div>
            </div>

            <div className="stat-card stat-card--amber">
              <div>
                <div className="stat-label">Assignments</div>
                <div className="stat-value">{stats.pendingAssignments ?? 0}</div>
                <div className="stat-foot">
                  Pending ({stats.submittedAssignments ?? 0} submitted, {stats.completedAssignments ?? 0} done)
                </div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}>
                <ClipboardList size={20} />
              </div>
            </div>

            <div className="stat-card stat-card--sky">
              <div>
                <div className="stat-label">Upcoming Exams</div>
                <div className="stat-value">{stats.upcomingExams ?? 0}</div>
                <div className="stat-foot">Scheduled from today onward</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--sky-soft)', color: 'var(--sky)' }}>
                <CalendarDays size={20} />
              </div>
            </div>

            <div className="stat-card stat-card--emerald">
              <div>
                <div className="stat-label">Active To-Dos</div>
                <div className="stat-value">{stats.activeTodos ?? 0}</div>
                <div className="stat-foot">{stats.completedTodos ?? 0} checked off</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
                <CheckSquare size={20} />
              </div>
            </div>
          </div>

          <div className="analytics-grid">
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <BarChart3 size={18} color="var(--primary)" /> Subject Study Progress
                </h2>
                <Link to="/learning-hub" className="btn btn-ghost btn-sm">
                  Learning Hub <ArrowRight size={14} />
                </Link>
              </div>
              <div className="card-body">
                {subjectBreakdown.length === 0 ? (
                  <div className="empty-state" style={{ padding: '20px 10px' }}>
                    <p>Schedule study sessions or load sample data to view subject completion bars.</p>
                    <button type="button" className="btn btn-primary btn-sm" onClick={handleSeedSample} disabled={seeding}>
                      <Sparkles size={14} /> Load Sample Data
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
                    {subjectBreakdown.map((row) => {
                      const pct = row.total ? Math.round((row.completed / row.total) * 100) : 0;
                      return (
                        <div key={row.subject} className="progress-row">
                          <div className="progress-header">
                            <span>{row.subject}</span>
                            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                              {row.completed}/{row.total} sessions ({pct}%)
                            </span>
                          </div>
                          <div className="progress-track">
                            <div className="progress-fill" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            <PomodoroTimer />
          </div>

          <div className="dashboard-grid">
            {/* Today's Study Schedule */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <BookOpen size={18} color="var(--primary)" /> Today&apos;s Study Plan
                </h2>
                <Link to="/study-tasks" className="btn btn-ghost btn-sm">
                  Manage <ArrowRight size={14} />
                </Link>
              </div>
              <div className="card-body">
                {data.todayStudyTasks.length === 0 ? (
                  <div className="empty-state" style={{ padding: '22px 10px' }}>
                    <p>No study sessions scheduled for today.</p>
                    <Link to="/study-tasks" className="btn btn-secondary btn-sm">
                      Schedule a Session
                    </Link>
                  </div>
                ) : (
                  <div className="item-list">
                    {data.todayStudyTasks.map((task) => {
                      const done = task.status === 'completed';
                      return (
                        <div key={task.id} className={`item-row ${done ? 'completed' : ''}`}>
                          <button
                            type="button"
                            className={`check-btn ${done ? 'checked' : ''}`}
                            onClick={() => toggleStudyTask(task.id)}
                            aria-label="Toggle study task completion"
                          >
                            {done && <Check size={14} />}
                          </button>
                          <div className="item-main">
                            <div className="item-title">
                              {task.subject}
                              {task.topic ? ` — ${task.topic}` : ''}
                            </div>
                            <div className="item-meta">
                              {(task.startTime || task.endTime) && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                  <Clock size={13} /> {formatTimeRange(task.startTime, task.endTime)}
                                </span>
                              )}
                              <StatusBadge value={task.status} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Upcoming Assignments */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <ClipboardList size={18} color="var(--amber)" /> Upcoming Assignments
                </h2>
                <Link to="/assignments" className="btn btn-ghost btn-sm">
                  Manage <ArrowRight size={14} />
                </Link>
              </div>
              <div className="card-body">
                {data.upcomingAssignments.length === 0 ? (
                  <div className="empty-state" style={{ padding: '22px 10px' }}>
                    <p>No pending or submitted assignments.</p>
                    <Link to="/assignments" className="btn btn-secondary btn-sm">
                      Add Assignment
                    </Link>
                  </div>
                ) : (
                  <div className="item-list">
                    {data.upcomingAssignments.map((item) => (
                      <div key={item.id} className="item-row">
                        <div className="item-main">
                          <div className="item-title">{item.title}</div>
                          <div className="item-meta">
                            <span>{item.subject}</span>
                            <span>Due {formatDate(item.dueDate)}</span>
                            <StatusBadge value={item.status} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Upcoming Exams */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <CalendarDays size={18} color="var(--sky)" /> Exam Countdown
                </h2>
                <Link to="/exams" className="btn btn-ghost btn-sm">
                  Manage <ArrowRight size={14} />
                </Link>
              </div>
              <div className="card-body">
                {data.upcomingExams.length === 0 ? (
                  <div className="empty-state" style={{ padding: '22px 10px' }}>
                    <p>No upcoming exams scheduled.</p>
                    <Link to="/exams" className="btn btn-secondary btn-sm">
                      Add Exam
                    </Link>
                  </div>
                ) : (
                  <div className="item-list">
                    {data.upcomingExams.map((exam) => (
                      <div key={exam.id} className="item-row">
                        <div className="item-main">
                          <div className="item-title">{exam.subject}</div>
                          <div className="item-meta">
                            <span>{formatDate(exam.examDate)}</span>
                            {exam.startTime && <span>{exam.startTime}</span>}
                            {exam.venue && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                <MapPin size={13} /> {exam.venue}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="badge badge-info">{formatCountdown(exam.examDate)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Active To-Dos */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <CheckSquare size={18} color="var(--emerald)" /> Active To-Dos
                </h2>
                <Link to="/todos" className="btn btn-ghost btn-sm">
                  Manage <ArrowRight size={14} />
                </Link>
              </div>
              <div className="card-body">
                {data.activeTodos.length === 0 ? (
                  <div className="empty-state" style={{ padding: '22px 10px' }}>
                    <p>All caught up! No pending to-do items.</p>
                    <Link to="/todos" className="btn btn-secondary btn-sm">
                      Add To-Do
                    </Link>
                  </div>
                ) : (
                  <div className="item-list">
                    {data.activeTodos.map((todo) => (
                      <div key={todo.id} className="item-row">
                        <button
                          type="button"
                          className="check-btn"
                          onClick={() => toggleTodo(todo.id)}
                          aria-label="Mark to-do complete"
                        />
                        <div className="item-main">
                          <div className="item-title">{todo.title}</div>
                          <div className="item-meta">
                            <StatusBadge value={todo.priority} label={`${todo.priority} priority`} />
                            {todo.dueDate && <span>Due {formatDate(todo.dueDate)}</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
