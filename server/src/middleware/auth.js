const jwt = require('jsonwebtoken');
const pool = require('../db');
const { jwtSecret } = require('../config');

// Step 1: who are you? Reads the token, then loads the user from the DATABASE.
// We check the database every time so the role can never be faked from the token.
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Please log in first' });

    const payload = jwt.verify(token, jwtSecret);
    const [rows] = await pool.query(
      'SELECT id, name, roll_number, email, role FROM users WHERE id = ?',
      [payload.id]
    );
    if (rows.length === 0) return res.status(401).json({ message: 'Account not found, please log in again' });

    req.user = rows[0];
    next();
  } catch (err) {
    res.status(401).json({ message: 'Session expired, please log in again' });
  }
}

// Step 2: are you allowed? Used after requireAuth on every admin route.
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admins only' });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };
