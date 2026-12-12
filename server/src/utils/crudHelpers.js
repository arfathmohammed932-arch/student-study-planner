const mongoose = require('mongoose');

function pickDefined(source, allowedFields) {
  const result = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
}

function assertValidId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error('Invalid ID');
    err.statusCode = 400;
    throw err;
  }
}

async function findOwnedDocument(Model, id, userId, resourceLabel) {
  assertValidId(id);
  const doc = await Model.findOne({ _id: id, userId });
  if (!doc) {
    const err = new Error(`${resourceLabel} not found`);
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = {
  pickDefined,
  assertValidId,
  findOwnedDocument,
  asyncHandler,
};
