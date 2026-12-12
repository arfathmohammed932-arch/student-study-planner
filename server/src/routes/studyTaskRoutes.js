const StudyTask = require('../models/StudyTask');
const { createResourceRouter } = require('./createResourceRouter');
const { findOwnedDocument, asyncHandler } = require('../utils/crudHelpers');
const { normalizeOptionalTime } = require('../utils/validators');

function normalizeStudyTask(payload, existingDoc) {
  const next = { ...payload };
  if ('startTime' in next) next.startTime = normalizeOptionalTime(next.startTime);
  if ('endTime' in next) next.endTime = normalizeOptionalTime(next.endTime);

  const start = 'startTime' in next ? next.startTime : existingDoc?.startTime || '';
  const end = 'endTime' in next ? next.endTime : existingDoc?.endTime || '';
  if (start && end && end < start) {
    const err = new Error('End time cannot be earlier than start time');
    err.statusCode = 400;
    throw err;
  }
  return next;
}

module.exports = createResourceRouter({
  Model: StudyTask,
  resourceLabel: 'Study task',
  allowedFields: ['subject', 'topic', 'studyDate', 'startTime', 'endTime', 'notes', 'status'],
  defaultSort: { studyDate: 1, startTime: 1, createdAt: -1 },
  normalizePayload: normalizeStudyTask,
  buildFilter: (query, escapeRegex) => {
    const filter = {};
    if (query.status && ['pending', 'completed'].includes(query.status)) {
      filter.status = query.status;
    }
    if (query.studyDate) {
      filter.studyDate = query.studyDate;
    }
    if (query.subject) {
      filter.subject = new RegExp(escapeRegex(query.subject), 'i');
    }
    return filter;
  },
  extraRoutes: (router) => {
    router.patch(
      '/:id/status',
      asyncHandler(async (req, res) => {
        const doc = await findOwnedDocument(StudyTask, req.params.id, req.user._id, 'Study task');
        const nextStatus = req.body.status || (doc.status === 'completed' ? 'pending' : 'completed');
        if (!['pending', 'completed'].includes(nextStatus)) {
          return res.status(400).json({ message: 'Status must be pending or completed' });
        }
        doc.status = nextStatus;
        await doc.save();
        return res.json({ item: doc });
      })
    );
  },
});
