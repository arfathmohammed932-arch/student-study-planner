const express = require('express');
const { requireAuth } = require('../middleware/auth');
const {
  pickDefined,
  findOwnedDocument,
  asyncHandler,
} = require('../utils/crudHelpers');

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function createResourceRouter({
  Model,
  resourceLabel,
  allowedFields,
  defaultSort,
  buildFilter,
  normalizePayload,
  extraRoutes,
}) {
  const router = express.Router();
  router.use(requireAuth);

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const filter = { userId: req.user._id };
      if (buildFilter) {
        Object.assign(filter, buildFilter(req.query, escapeRegex));
      }
      const items = await Model.find(filter).sort(defaultSort);
      res.json({ items });
    })
  );

  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const payload = pickDefined(req.body, allowedFields);
      const normalized = normalizePayload ? normalizePayload(payload) : payload;
      const item = await Model.create({
        ...normalized,
        userId: req.user._id,
      });
      res.status(201).json({ item });
    })
  );

  router.put(
    '/:id',
    asyncHandler(async (req, res) => {
      const doc = await findOwnedDocument(Model, req.params.id, req.user._id, resourceLabel);
      const updates = pickDefined(req.body, allowedFields);
      const normalized = normalizePayload ? normalizePayload(updates, doc) : updates;
      Object.assign(doc, normalized);
      await doc.save();
      res.json({ item: doc });
    })
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const doc = await findOwnedDocument(Model, req.params.id, req.user._id, resourceLabel);
      await doc.deleteOne();
      res.json({ deletedId: doc.id });
    })
  );

  if (extraRoutes) {
    extraRoutes(router);
  }

  return router;
}

module.exports = { createResourceRouter };
