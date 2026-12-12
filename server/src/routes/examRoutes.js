const Exam = require('../models/Exam');
const { createResourceRouter } = require('./createResourceRouter');
const { normalizeOptionalTime } = require('../utils/validators');

module.exports = createResourceRouter({
  Model: Exam,
  resourceLabel: 'Exam',
  allowedFields: ['subject', 'examDate', 'startTime', 'venue', 'notes'],
  defaultSort: { examDate: 1, startTime: 1, createdAt: -1 },
  normalizePayload: (payload) => {
    const next = { ...payload };
    if ('startTime' in next) next.startTime = normalizeOptionalTime(next.startTime);
    return next;
  },
  buildFilter: (query, escapeRegex) => {
    const filter = {};
    if (query.subject) {
      filter.subject = new RegExp(escapeRegex(query.subject), 'i');
    }
    if (query.fromDate) {
      filter.examDate = { $gte: query.fromDate };
    }
    return filter;
  },
});
