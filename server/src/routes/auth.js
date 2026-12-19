const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { jwtSecret } = require('../config');
const { requireAuth } = require('../middleware/auth');
const { EMAIL_RE, str, wrap, badRequest } = require('../validate');

const makeToken = (user) => jwt.sign({ id: user.id }, jwtSecret, { expiresIn: '12h' });
const publicUser = (u) => ({ id: u.id, name: u.name, rollNumber: u.roll_number, email: u.email, role: u.role });

// S1 - sign up. The role is ALWAYS 'student' here; it is never read from the request.
router.post('/signup', wrap(async (req, res) => {
  const name = str(req.body.name);
  const rollNumber = str(req.body.rollNumber);
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  const errors = {};
  if (!name) errors.name = 'Name is required';
  else if (name.length > 100) errors.name = 'Name is too long';
  if (!rollNumber) errors.rollNumber = 'Roll number is required';
  else if (rollNumber.length > 30) errors.rollNumber = 'Roll number is too long';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email';
  if (password.length < 6) errors.password = 'Password must be at least 6 characters';
  if (Object.keys(errors).length) return badRequest(res, errors);

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) {
    return res.status(409).json({ message: 'Email already registered', errors: { email: 'This email is already registered' } });
  }

  const hash = await bcrypt.hash(password, 10); // never store the plain password
  const [result] = await pool.query(
    'INSERT INTO users (name, roll_number, email, password_hash) VALUES (?, ?, ?, ?)',
    [name, rollNumber, email, hash]
  );
  const user = { id: result.insertId, name, roll_number: rollNumber, email, role: 'student' };
  res.status(201).json({ token: makeToken(user), user: publicUser(user) });
}));

// S1 - log in
router.post('/login', wrap(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  const errors = {};
  if (!email) errors.email = 'Email is required';
  if (!password) errors.password = 'Password is required';
  if (Object.keys(errors).length) return badRequest(res, errors);

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  const ok = rows.length > 0 && (await bcrypt.compare(password, rows[0].password_hash));
  // Same message for "no such email" and "wrong password" so attackers learn nothing.
  if (!ok) return res.status(401).json({ message: 'Wrong email or password' });

  res.json({ token: makeToken(rows[0]), user: publicUser(rows[0]) });
}));

// Lets the frontend restore the session after a page refresh.
router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

module.exports = router;
