import { useState } from 'react';
import { Calendar, Check, CheckSquare, Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useResource } from '../hooks/useResource';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate } from '../utils/dateUtils';

const EMPTY_FORM = {
  title: '',
  dueDate: '',
  priority: 'medium',
  isCompleted: false,
};

export function TodosPage() {
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [completedFilter, setCompletedFilter] = useState('all');

  const { items, loading, error, refresh, createItem, updateItem, deleteItem } = useResource('/todos', {
    priority: priorityFilter,
    isCompleted: completedFilter,
  });

  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState('medium');
  const [quickAdding, setQuickAdding] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    setQuickAdding(true);
    try {
      await createItem({ title: quickTitle.trim(), priority: quickPriority });
      setQuickTitle('');
    } finally {
      setQuickAdding(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (todo) => {
    setEditing(todo);
    setForm({
      title: todo.title || '',
      dueDate: todo.dueDate || '',
      priority: todo.priority || 'medium',
      isCompleted: Boolean(todo.isCompleted),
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
      setFormError(err.message || 'Could not save to-do item');
    } finally {
      setSaving(false);
    }
  };

  const toggleTodo = async (todo) => {
    await apiRequest(`/todos/${todo.id}/toggle`, { method: 'PATCH', body: JSON.stringify({}) });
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
          <h1 className="page-title">To-Do List</h1>
          <p className="page-subtitle">Capture quick study tasks with priority levels and optional due dates.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> New To-Do
        </button>
      </div>

      {/* Quick Add Bar */}
      <form className="toolbar" onSubmit={handleQuickAdd}>
        <div className="toolbar-grow">
          <input
            className="input"
            type="text"
            maxLength={200}
            placeholder="Quick add a task (e.g. Print lab manual before 3 PM)..."
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
          />
        </div>
        <div style={{ width: 140 }}>
          <select
            className="select"
            value={quickPriority}
            onChange={(e) => setQuickPriority(e.target.value)}
            aria-label="Quick add priority"
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={quickAdding || !quickTitle.trim()}>
          {quickAdding ? 'Adding...' : 'Quick Add'}
        </button>
      </form>

      {/* Filters */}
      <div className="toolbar" style={{ background: 'transparent', border: 'none', padding: '0 0 14px' }}>
        <div style={{ width: 165 }}>
          <select
            className="select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>
        <div style={{ width: 165 }}>
          <select
            className="select"
            value={completedFilter}
            onChange={(e) => setCompletedFilter(e.target.value)}
            aria-label="Filter by completion"
          >
            <option value="all">All Tasks</option>
            <option value="false">Active Only</option>
            <option value="true">Completed Only</option>
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="card-body">
          {loading ? (
            <div style={{ color: 'var(--text-muted)' }}>Loading to-do items...</div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <CheckSquare size={32} color="var(--text-subtle)" />
              <h4>No to-do items found</h4>
              <p>Use the quick-add bar above to stay on top of small daily tasks.</p>
            </div>
          ) : (
            <div className="item-list">
              {items.map((todo) => (
                <div key={todo.id} className={`item-row ${todo.isCompleted ? 'completed' : ''}`}>
                  <button
                    type="button"
                    className={`check-btn ${todo.isCompleted ? 'checked' : ''}`}
                    onClick={() => toggleTodo(todo)}
                    aria-label="Toggle to-do completed"
                  >
                    {todo.isCompleted && <Check size={14} />}
                  </button>
                  <div className="item-main">
                    <div className="item-title">{todo.title}</div>
                    <div className="item-meta">
                      <StatusBadge value={todo.priority} label={`${todo.priority} priority`} />
                      {todo.dueDate && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={13} /> Due {formatDate(todo.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="item-actions">
                    <button type="button" className="icon-btn" onClick={() => openEdit(todo)} aria-label="Edit">
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => setDeleteTarget(todo)}
                      aria-label="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal open={modalOpen} title={editing ? 'Edit To-Do' : 'New To-Do'} onClose={() => setModalOpen(false)}>
        {formError && <div className="alert alert-error">{formError}</div>}
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-field full">
            <label className="form-label">Title *</label>
            <input
              className="input"
              required
              maxLength={200}
              placeholder="e.g. Review flashcards for Biology quiz"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Due Date</label>
            <input
              className="input"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Priority</label>
            <select
              className="select"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="form-field full">
            <div className="modal-footer" style={{ marginTop: 4 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create To-Do'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete To-Do"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
