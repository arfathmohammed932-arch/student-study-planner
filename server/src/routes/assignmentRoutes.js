const Assignment = require('../models/Assignment');
const { createResourceRouter } = require('./createResourceRouter');
const { findOwnedDocument, asyncHandler } = require('../utils/crudHelpers');

module.exports = createResourceRouter({
  Model: Assignment,
  resourceLabel: 'Assignment',
  allowedFields: ['subject', 'title', 'description', 'dueDate', 'status'],
  defaultSort: { dueDate: 1, createdAt: -1 },
  buildFilter: (query, escapeRegex) => {
    const filter = {};
    if (query.status && ['pending', 'submitted', 'completed'].includes(query.status)) {
      filter.status = query.status;
    }
    if (query.search) {
      const regex = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ subject: regex }, { title: regex }];
    }
    return filter;
  },
  extraRoutes: (router) => {
    router.patch(
      '/:id/status',
      asyncHandler(async (req, res) => {
        const doc = await findOwnedDocument(Assignment, req.params.id, req.user._id, 'Assignment');
        const { status } = req.body;
        if (!['pending', 'submitted', 'completed'].includes(status)) {
          return res.status(400).json({ message: 'Status must be pending, submitted, or completed' });
        }
        doc.status = status;
        await doc.save();
        return res.json({ item: doc });
      })
    );
  },
});
