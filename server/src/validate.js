// Small helpers so every route validates the same way.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Turns anything into a trimmed string ('' if it is not text).
const str = (v) => (typeof v === 'string' ? v.trim() : '');

// Wraps async routes so a thrown error goes to the error handler.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Sends a 400 with a message plus a per-field error object.
function badRequest(res, errors, message = 'Please fix the highlighted fields') {
  return res.status(400).json({ message, errors });
}

module.exports = { EMAIL_RE, str, wrap, badRequest };
