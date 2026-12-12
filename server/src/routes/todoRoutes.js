const Todo = require('../models/Todo');
const { createResourceRouter } = require('./createResourceRouter');
const { findOwnedDocument, asyncHandler } = require('../utils/crudHelpers');
const { normalizeOptionalDate } = require('../utils/validators');

module.exports = createResourceRouter({
  Model: Todo,
  resourceLabel: 'To-do item',
  allowedFields: ['title', 'dueDate', 'priority', 'isCompleted'],
  defaultSort: { isCompleted: 1, dueDate: 1, createdAt: -1 },
  normalizePayload: (payload) => {
    const next = { ...payload };
    if ('dueDate' in next) {
      next.dueDate = normalizeOptionalDate(next.dueDate);
    }
    return next;
  },
  buildFilter: (query) => {
    const filter = {};
    if (query.priority && ['low', 'medium', 'high'].includes(query.priority)) {
      filter.priority = query.priority;
    }
    if (query.isCompleted === 'true') filter.isCompleted = true;
    if (query.isCompleted === 'false') filter.isCompleted = false;
    return filter;
  },
  extraRoutes: (router) => {
    router.patch(
      '/:id/toggle',
      asyncHandler(async (req, res) => {
        const doc = await findOwnedDocument(Todo, req.params.id, req.user._id, 'To-do item');
        doc.isCompleted =
          typeof req.body.isCompleted === 'boolean' ? req.body.isCompleted : !doc.isCompleted;
        await doc.save();
        return res.json({ item: doc });
      })
    );
  },
});
