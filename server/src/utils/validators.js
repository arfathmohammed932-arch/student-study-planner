const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function isValidTimeString(value) {
  if (value === undefined || value === null || value === '') return true;
  return typeof value === 'string' && TIME_RE.test(value);
}

function normalizeOptionalTime(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function normalizeOptionalDate(value) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  return String(value).trim();
}

module.exports = {
  DATE_RE,
  TIME_RE,
  isValidDateString,
  isValidTimeString,
  normalizeOptionalTime,
  normalizeOptionalDate,
};
