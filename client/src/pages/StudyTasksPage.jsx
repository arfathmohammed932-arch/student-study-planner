import { useState } from 'react';
import { BookOpen, Calendar, Check, Clock, Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useResource } from '../hooks/useResource';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate, formatTimeRange, getTodayISO } from '../utils/dateUtils';

const EMPTY_FORM = {
  subject: '',
  topic: '',
  studyDate: getTodayISO(),
  startTime: '',
  endTime: '',
  notes: '',
  status: 'pending',
};

export function StudyTasksPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');

  const { items, loading, error, refresh, createItem, updateItem, deleteItem } = useResource('/study-tasks', {
    status: statusFilter,
    studyDate: dateFilter,
    subject: subjectFilter,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, studyDate: dateFilter || getTodayISO() });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setForm({
      subject: task.subject || '',
      topic: task.topic || '',
      studyDate: task.studyDate || getTodayISO(),
      startTime: task.startTime || '',
      endTime: task.endTime || '',
      notes: task.notes || '',
      status: task.status || 'pending',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await updateItem(editing.id, form);
      } else {
        await createItem(form);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Could not save study session');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (task) => {
    await apiRequest(`/study-tasks/${task.id}/status`, { method: 'PATCH', body: JSON.stringify({}) });
    await refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteItem(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Study Planner</h1>
          <p className="page-subtitle">Schedule focused study blocks by subject, topic, date, and time.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> New Study Session
        </button>
      </div>

      <div className="toolbar">
        <div className="toolbar-grow">
          <input
            className="input"
            type="text"
            placeholder="Filter by subject..."
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          />
        </div>
        <div style={{ width: 170 }}>
          <input
            className="input"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by study date"
          />
        </div>
        <div style={{ width: 150 }}>
          <select
            className="select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        {(subjectFilter || dateFilter || statusFilter !== 'all') && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setSubjectFilter('');
              setDateFilter('');
              setStatusFilter('all');
            }}
          >
            Clear
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="card-body">
          {loading ? (
            <div style={{ color: 'var(--text-muted)' }}>Loading study sessions...</div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <BookOpen size={32} color="var(--text-subtle)" />
              <h4>No study sessions found</h4>
              <p>Create a study session to plan your daily or weekly revision blocks.</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
                <Plus size={15} /> Add Study Session
              </button>
            </div>
          ) : (
            <div className="item-list">
              {items.map((task) => {
                const done = task.status === 'completed';
                return (
                  <div key={task.id} className={`item-row ${done ? 'completed' : ''}`}>
                    <button
                      type="button"
                      className={`check-btn ${done ? 'checked' : ''}`}
                      onClick={() => toggleStatus(task)}
                      aria-label="Toggle study session status"
                    >
                      {done && <Check size={14} />}
                    </button>
                    <div className="item-main">
                      <div className="item-title">
                        {task.subject}
                        {task.topic ? ` — ${task.topic}` : ''}
                      </div>
                      <div className="item-meta">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={13} /> {formatDate(task.studyDate)}
                        </span>
                        {(task.startTime || task.endTime) && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={13} /> {formatTimeRange(task.startTime, task.endTime)}
                          </span>
                        )}
                        <StatusBadge value={task.status} />
                      </div>
                      {task.notes && <p className="item-notes">{task.notes}</p>}
                    </div>
                    <div className="item-actions">
                      <button type="button" className="icon-btn" onClick={() => openEdit(task)} aria-label="Edit">
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => setDeleteTarget(task)}
                        aria-label="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Study Session' : 'New Study Session'}
        onClose={() => setModalOpen(false)}
      >
        {formError && <div className="alert alert-error">{formError}</div>}
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-field">
            <label className="form-label">Subject *</label>
            <input
              className="input"
              required
              maxLength={120}
              placeholder="e.g. Data Structures"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Study Date *</label>
            <input
              className="input"
              type="date"
              required
              value={form.studyDate}
              onChange={(e) => setForm({ ...form, studyDate: e.target.value })}
            />
          </div>
          <div className="form-field full">
            <label className="form-label">Topic</label>
            <input
              className="input"
              maxLength={200}
              placeholder="e.g. Dynamic Programming & Memoization"
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Start Time</label>
            <input
              className="input"
              type="time"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">End Time</label>
            <input
              className="input"
              type="time"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
            />
          </div>
          {editing && (
            <div className="form-field full">
              <label className="form-label">Status</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          )}
          <div className="form-field full">
            <label className="form-label">Notes</label>
            <textarea
              className="textarea"
              placeholder="Goals, textbook chapters, or practice problems..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="form-field full">
            <div className="modal-footer" style={{ marginTop: 4 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Session'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Study Session"
        message={`Remove "${deleteTarget?.subject}${deleteTarget?.topic ? ` — ${deleteTarget.topic}` : ''}" from your study planner?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
