import { useState } from 'react';
import { BookOpen, CalendarDays, CheckCircle2, Database, GraduationCap, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register(form);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-showcase">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="brand-icon" style={{ width: 44, height: 44 }}>
                <GraduationCap size={23} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>StudyFlow</div>
                <div style={{ fontSize: '0.8rem', color: '#99f6e4' }}>MERN Student Study Planner</div>
              </div>
            </div>

            <h2 style={{ margin: '26px 0 10px', fontSize: '1.45rem', lineHeight: 1.28 }}>
              Plan your semester with clarity &amp; focus.
            </h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.55 }}>
              Built with React.js, Node.js, Express.js, and MongoDB to unify your study schedule, coursework, exams,
              and AI-assisted learning tools.
            </p>

            <div className="auth-feature-list">
              <div className="auth-feature-item">
                <BookOpen size={17} color="#2dd4bf" />
                <span>Time-slotted Study Planner &amp; Pomodoro Timer</span>
              </div>
              <div className="auth-feature-item">
                <CalendarDays size={17} color="#2dd4bf" />
                <span>Assignment Deadlines &amp; Exam Countdowns</span>
              </div>
              <div className="auth-feature-item">
                <Sparkles size={17} color="#2dd4bf" />
                <span>Learning Hub with Gemini AI, Textbooks &amp; Concept APIs</span>
              </div>
              <div className="auth-feature-item">
                <Database size={17} color="#2dd4bf" />
                <span>Live MongoDB Telemetry &amp; REST API Architecture</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: '#94a3b8' }}>
            <CheckCircle2 size={15} color="#34d399" />
            <span>JWT Secured &bull; MongoDB Backed &bull; Responsive Design</span>
          </div>
        </aside>

        <div className="auth-card">
          <h1 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 700 }}>
            {mode === 'login' ? 'Sign in to your planner' : 'Create your student account'}
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            {mode === 'login'
              ? 'Access your saved study tasks, assignments, and exams.'
              : 'Get started in seconds with full MongoDB persistence.'}
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Create Account
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <div className="form-field">
                <label className="form-label" htmlFor="auth-name">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  className="input"
                  type="text"
                  placeholder="e.g. Mohammed Arfath"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  maxLength={100}
                />
              </div>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="auth-email">
                Email Address
              </label>
              <input
                id="auth-email"
                className="input"
                type="email"
                placeholder="student@university.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                maxLength={190}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                className="input"
                type="password"
                placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 4 }}>
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In to Planner'
                  : 'Create Student Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
