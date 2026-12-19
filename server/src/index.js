const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { port, db } = require('./config');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const imagesDir = path.join(__dirname, '..', 'public', 'images');

// Older databases still store /images/<name>.svg for the seeded dishes. Those drawings were replaced by
// photos (<name>.webp), so serve the photo when the old .svg file no longer exists. No re-seed needed.
app.get('/images/:name.svg', (req, res, next) => {
  const svg = path.join(imagesDir, `${req.params.name}.svg`);
  const webp = path.join(imagesDir, `${req.params.name}.webp`);
  if (!fs.existsSync(svg) && fs.existsSync(webp)) return res.sendFile(webp);
  next();
});
app.use('/images', express.static(imagesDir));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/newsletter', require('./routes/newsletter'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

// If the React app was built (client/dist), serve it from this same server.
// Then ONE command (npm start) runs the whole app on one port.
const dist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// Last stop for any error
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Bad JSON' });
  // Database not reachable (MySQL stopped, wrong port...) -> say so, instead of a vague "Server error"
  if (['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'PROTOCOL_CONNECTION_LOST'].includes(err.code)) {
    return res.status(503).json({ message: 'Cannot reach the database. Make sure MySQL is running, then try again.' });
  }
  console.error(err);
  res.status(500).json({ message: 'Server error, please try again' });
});

app.listen(port, () => {
  console.log(`CampusEats running on http://localhost:${port}`);
  // Tell the developer right away if the database is not reachable.
  pool.query('SELECT 1')
    .then(() => console.log(`Database connected (${db.host}:${db.port}/${db.database})`))
    .catch((err) => console.error(`\n!! Cannot reach MySQL at ${db.host}:${db.port} (${err.code || err.message}).\n!! Start your database, check DB_HOST / DB_PORT / DB_PASSWORD in server/.env, then restart.\n`));
});
