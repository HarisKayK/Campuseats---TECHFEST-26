const router = require('express').Router();
const pool = require('../db');
const { EMAIL_RE, str, wrap, badRequest } = require('../validate');

// Footer "Subscribe Our Newsletter" box. The table is also in db/schema.sql,
// but it is created here too so an existing database keeps working without re-seeding.
let tableReady = null;
const ensureTable = () => {
  if (!tableReady) {
    tableReady = pool
      .query(
        `CREATE TABLE IF NOT EXISTS newsletter_subscribers (
           id INT AUTO_INCREMENT PRIMARY KEY,
           email VARCHAR(150) NOT NULL UNIQUE,
           created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
         )`
      )
      .catch((err) => { tableReady = null; throw err; });
  }
  return tableReady;
};

router.post('/', wrap(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 150) return badRequest(res, { email: 'Enter a valid email' }, 'Enter a valid email');
  await ensureTable();
  await pool.query('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [email]); // same answer if already subscribed
  res.status(201).json({ ok: true });
}));

module.exports = router;
