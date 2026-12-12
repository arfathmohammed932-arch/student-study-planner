import { useMemo, useState } from 'react';
import { CalendarDays, Clock, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useResource } from '../hooks/useResource';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { formatCountdown, formatDate, getDaysRemaining, getTodayISO } from '../utils/dateUtils';

const EMPTY_FORM = {
  subject: '',
  examDate: getTodayISO(),
  startTime: '',
  venue: '',
  notes: '',
};

export function ExamsPage() {
  const [subjectFilter, setSubjectFilter] = useState('');
  const [scope, setScope] = useState('upcoming');

  const { items, loading, error, createItem, updateItem, deleteItem } = useResource('/exams', {
    subject: subjectFilter,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const visibleItems = useMemo(() => {
    const today = getTodayISO();
    if (scope === 'upcoming') return items.filter((e) => e.examDate >= today);
    if (scope === 'past') return items.filter((e) => e.examDate < today);
    return items;
  }, [items, scope]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (exam) => {
    setEditing(exam);
    setForm({
      subject: exam.subject || '',
      examDate: exam.examDate || getTodayISO(),
      startTime: exam.startTime || '',
      venue: exam.venue || '',
      notes: exam.notes || '',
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
      setFormError(err.message || 'Could not save exam');
    } finally {
      setSaving(false);
    }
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
          <h1 className="page-title">Exam Schedule</h1>
          <p className="page-subtitle">Keep track of exam dates, venues, start times, and countdowns.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Exam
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
          <select
            className="select"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            aria-label="Filter exams by timeframe"
          >
            <option value="upcoming">Upcoming Exams</option>
            <option value="past">Past Exams</option>
            <option value="all">All Exams</option>
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="card-body">
          {loading ? (
            <div style={{ color: 'var(--text-muted)' }}>Loading exams...</div>
          ) : visibleItems.length === 0 ? (
            <div className="empty-state">
              <CalendarDays size={32} color="var(--text-subtle)" />
              <h4>No {scope === 'all' ? '' : scope} exams scheduled</h4>
              <p>Add exam dates and hall details so nothing catches you off guard.</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
                <Plus size={15} /> Schedule Exam
              </button>
            </div>
          ) : (
            <div className="item-list">
              {visibleItems.map((exam) => {
                const days = getDaysRemaining(exam.examDate);
                const countdownTone =
                  days !== null && days < 0
                    ? 'badge-neutral'
                    : days !== null && days <= 3
                      ? 'badge-danger'
                      : 'badge-info';

                return (
                  <div key={exam.id} className="item-row">
                    <div className="item-main">
                      <div className="item-title">{exam.subject}</div>
                      <div className="item-meta">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <CalendarDays size={13} /> {formatDate(exam.examDate)}
                        </span>
                        {exam.startTime && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={13} /> {exam.startTime}
                          </span>
                        )}
                        {exam.venue && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={13} /> {exam.venue}
                          </span>
                        )}
                      </div>
                      {exam.notes && <p className="item-notes">{exam.notes}</p>}
                    </div>
                    <div className="item-actions">
                      <span className={`badge ${countdownTone}`}>{formatCountdown(exam.examDate)}</span>
                      <button type="button" className="icon-btn" onClick={() => openEdit(exam)} aria-label="Edit">
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => setDeleteTarget(exam)}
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

      <Modal open={modalOpen} title={editing ? 'Edit Exam' : 'Schedule Exam'} onClose={() => setModalOpen(false)}>
        {formError && <div className="alert alert-error">{formError}</div>}
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-field full">
            <label className="form-label">Subject *</label>
            <input
              className="input"
              required
              maxLength={120}
              placeholder="e.g. Operating Systems"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Exam Date *</label>
            <input
              className="input"
              type="date"
              required
              value={form.examDate}
              onChange={(e) => setForm({ ...form, examDate: e.target.value })}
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
          <div className="form-field full">
            <label className="form-label">Venue / Exam Hall</label>
            <input
              className="input"
              maxLength={190}
              placeholder="e.g. Block C, Room 204"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
            />
          </div>
          <div className="form-field full">
            <label className="form-label">Notes / Syllabus Scope</label>
            <textarea
              className="textarea"
              placeholder="Allowed materials, syllabus units, seat number..."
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
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Exam'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Exam"
        message={`Remove the "${deleteTarget?.subject}" exam from your schedule?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
