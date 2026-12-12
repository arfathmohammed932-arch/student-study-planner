import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Database, KeyRound, RefreshCw, Server, Table2 } from 'lucide-react';
import { apiRequest } from '../api/client';

const API_ENDPOINTS = [
  { method: 'POST', path: '/api/auth/register', desc: 'Register student account & issue JWT' },
  { method: 'POST', path: '/api/auth/login', desc: 'Authenticate student & issue JWT' },
  { method: 'GET', path: '/api/dashboard', desc: 'Aggregated KPIs, subject breakdown & daily schedule' },
  { method: 'GET / POST', path: '/api/study-tasks', desc: 'List & create scheduled study sessions' },
  { method: 'GET / POST', path: '/api/assignments', desc: 'List & create coursework assignments' },
  { method: 'GET / POST', path: '/api/exams', desc: 'List & create upcoming exam schedules' },
  { method: 'GET / POST', path: '/api/todos', desc: 'List & create priority to-do checklist items' },
  { method: 'POST', path: '/api/learning/ai-coach', desc: 'AI Tutor, Flashcards & Study Plan (Gemini / Built-in)' },
  { method: 'GET', path: '/api/learning/concept', desc: 'Wikipedia & Dictionary concept summary' },
  { method: 'GET', path: '/api/learning/books', desc: 'Open Library academic textbook search' },
  { method: 'GET', path: '/api/system/status', desc: 'Live MongoDB connection & API integration status' },
];

export function SystemHubPage() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/system/status');
      setStatus(data);
    } catch (err) {
      setError(err.message || 'Could not load system status');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Architecture, MongoDB &amp; APIs</h1>
          <p className="page-subtitle">
            Live database telemetry, SQL-to-MongoDB schema mapping, and external learning API configuration.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={loadStatus} disabled={loading}>
          <RefreshCw size={15} /> {loading ? 'Refreshing...' : 'Refresh Live Status'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {status && (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            <div className="stat-card">
              <div>
                <div className="stat-label">MongoDB Status</div>
                <div className="stat-value" style={{ fontSize: '1.35rem', color: 'var(--emerald)' }}>
                  {status.database.connected ? 'Connected' : 'Disconnected'}
                </div>
                <div className="stat-foot">
                  mongodb://{status.database.host}:{status.database.port}/{status.database.name}
                </div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
                <Database size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">MERN Stack Runtime</div>
                <div className="stat-value" style={{ fontSize: '1.35rem' }}>React + Express</div>
                <div className="stat-foot">JWT Auth + Mongoose ODM + REST API</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                <Server size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Learning APIs Ready</div>
                <div className="stat-value" style={{ fontSize: '1.35rem' }}>
                  {status.integrations.length} / {status.integrations.length}
                </div>
                <div className="stat-foot">Built-in engine active; optional keys supported</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--sky-soft)', color: 'var(--sky)' }}>
                <KeyRound size={20} />
              </div>
            </div>
          </div>

          <div className="dashboard-grid" style={{ marginBottom: 20 }}>
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <Table2 size={18} color="var(--primary)" /> SQL to MongoDB Collection Mapping
                </h2>
                <span className="badge badge-success">Live Counts</span>
              </div>
              <div className="card-body data-table-wrap" style={{ padding: 0 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Original SQL Table</th>
                      <th>MongoDB Collection</th>
                      <th>Your Records</th>
                      <th>Total in DB</th>
                    </tr>
                  </thead>
                  <tbody>
                    {status.collections.map((col) => (
                      <tr key={col.collection}>
                        <td>
                          <span className="code-chip">{col.sqlTable}</span>
                        </td>
                        <td>
                          <span className="code-chip">{col.collection}</span>
                        </td>
                        <td>
                          <strong>{col.userCount}</strong>
                        </td>
                        <td>{col.totalCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <KeyRound size={18} color="var(--amber)" /> External Student Learning APIs
                </h2>
              </div>
              <div className="card-body">
                <div className="item-list">
                  {status.integrations.map((item) => (
                    <div key={item.id} className="item-row">
                      <div className="item-main">
                        <div className="item-title">{item.name}</div>
                        <div className="item-meta">
                          <span className="code-chip">{item.envVar}</span>
                          <span>{item.purpose}</span>
                        </div>
                      </div>
                      <span className={`badge ${item.configured ? 'badge-success' : 'badge-primary'}`}>
                        {item.configured ? 'Live Key Active' : 'Built-in Ready'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">
                <CheckCircle2 size={18} color="var(--primary)" /> Express REST API Endpoints
              </h2>
              <span className="badge badge-primary">http://localhost:5000</span>
            </div>
            <div className="card-body data-table-wrap" style={{ padding: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>HTTP Method</th>
                    <th>Endpoint</th>
                    <th>Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  {API_ENDPOINTS.map((ep) => (
                    <tr key={ep.path}>
                      <td>
                        <span className="badge badge-primary">{ep.method}</span>
                      </td>
                      <td>
                        <span className="code-chip">{ep.path}</span>
                      </td>
                      <td>{ep.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
