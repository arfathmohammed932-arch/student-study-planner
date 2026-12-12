import { useState } from 'react';
import { Calendar, ClipboardList, Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useResource } from '../hooks/useResource';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate, getDaysRemaining, getTodayISO } from '../utils/dateUtils';

const EMPTY_FORM = {
  subject: '',
  title: '',
  description: '',
  dueDate: getTodayISO(),
  status: 'pending',
};

export function AssignmentsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const { items, loading, error, refresh, createItem, updateItem, deleteItem } = useResource('/assignments', {
    status: statusFilter,
    search,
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
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      subject: item.subject || '',
      title: item.title || '',
      description: item.description || '',
      dueDate: item.dueDate || getTodayISO(),
      status: item.status || 'pending',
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
      setFormError(err.message || 'Could not save assignment');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    await apiRequest(`/assignments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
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
          <h1 className="page-title">Assignments</h1>
          <p className="page-subtitle">Track coursework deadlines and status from pending to submitted &amp; completed.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> New Assignment
        </button>
      </div>

      <div className="toolbar">
        <div className="toolbar-grow">
          <input
            className="input"
            type="text"
            placeholder="Search by subject or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ width: 170 }}>
          <select
            className="select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter assignments by status"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="submitted">Submitted</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="card-body">
          {loading ? (
            <div style={{ color: 'var(--text-muted)' }}>Loading assignments...</div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <ClipboardList size={32} color="var(--text-subtle)" />
              <h4>No assignments found</h4>
              <p>Add your upcoming homework, labs, and project submissions here.</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
                <Plus size={15} /> Add Assignment
              </button>
            </div>
          ) : (
            <div className="item-list">
              {items.map((item) => {
                const daysLeft = getDaysRemaining(item.dueDate);
                const isOverdue = item.status === 'pending' && daysLeft !== null && daysLeft < 0;
                const isDone = item.status === 'completed';

                return (
                  <div key={item.id} className={`item-row ${isDone ? 'completed' : ''}`}>
                    <div className="item-main">
                      <div className="item-title">{item.title}</div>
                      <div className="item-meta">
                        <span className="badge badge-primary">{item.subject}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={13} /> Due {formatDate(item.dueDate)}
                        </span>
                        <StatusBadge value={item.status} />
                        {isOverdue && <span className="badge badge-danger">Overdue</span>}
                      </div>
                      {item.description && <p className="item-notes">{item.description}</p>}
                    </div>
                    <div className="item-actions">
                      <select
                        className="select"
                        style={{ width: 126, padding: '6px 8px', fontSize: '0.8rem' }}
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        aria-label="Assignment status"
                      >
                        <option value="pending">Pending</option>
                        <option value="submitted">Submitted</option>
                        <option value="completed">Completed</option>
                      </select>
                      <button type="button" className="icon-btn" onClick={() => openEdit(item)} aria-label="Edit">
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => setDeleteTarget(item)}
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
        title={editing ? 'Edit Assignment' : 'New Assignment'}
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
              placeholder="e.g. Database Systems"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Due Date *</label>
            <input
              className="input"
              type="date"
              required
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
          <div className="form-field full">
            <label className="form-label">Title *</label>
            <input
              className="input"
              required
              maxLength={200}
              placeholder="e.g. ER Diagram & Normalization Report"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="form-field full">
            <label className="form-label">Status</label>
            <select
              className="select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="pending">Pending</option>
              <option value="submitted">Submitted</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="form-field full">
            <label className="form-label">Description</label>
            <textarea
              className="textarea"
              placeholder="Submission guidelines, rubric details, or notes..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="form-field full">
            <div className="modal-footer" style={{ marginTop: 4 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Assignment'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Assignment"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
