function errorHandler(err, _req, res, _next) {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages[0] || 'Validation failed', errors: messages });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource ID format' });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ message: `A record with this ${field} already exists` });
  }

  const status = err.statusCode || 500;
  const message = status >= 500 ? 'Internal server error' : err.message;
  if (status >= 500) {
    console.error(err);
  }
  return res.status(status).json({ message });
}

module.exports = { errorHandler };
