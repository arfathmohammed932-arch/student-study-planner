const TONE_BY_VALUE = {
  completed: 'badge-success',
  submitted: 'badge-info',
  pending: 'badge-warning',
  low: 'badge-neutral',
  medium: 'badge-warning',
  high: 'badge-danger',
};

export function StatusBadge({ value, label }) {
  const tone = TONE_BY_VALUE[value] || 'badge-neutral';
  return <span className={`badge ${tone}`}>{label || value}</span>;
}
