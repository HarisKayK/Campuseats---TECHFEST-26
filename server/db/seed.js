// Run with: npm run seed
// Creates the database + tables, then adds the menu and the admin account.
// Safe to run again: it only adds data that is missing.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { db } = require('../src/config');

const MENU = [
  ['Chicken Shawarma', 'Fast Food', 350, 'chicken-shawarma'],
  ['Zinger Burger', 'Fast Food', 450, 'zinger-burger'],
  ['Fries (Large)', 'Fast Food', 200, 'fries'],
  ['Chicken Biryani', 'Desi', 300, 'chicken-biryani'],
  ['Daal Chawal', 'Desi', 180, 'daal-chawal'],
  ['Samosa (2 pcs)', 'Snacks', 80, 'samosa'],
  ['Chai', 'Drinks', 60, 'chai'],
  ['Cold Drink', 'Drinks', 100, 'cold-drink'],
  ['Cold Coffee', 'Drinks', 250, 'cold-coffee'],
  ['Gulab Jamun (2 pcs)', 'Desserts', 120, 'gulab-jamun'],
];

(async () => {
  if (!/^\w+$/.test(db.database)) throw new Error('DB_NAME can only have letters, numbers and _');

  const options = {
    host: db.host, port: db.port, user: db.user, password: db.password, multipleStatements: true,
  };
  if (process.env.DATABASE_URL) options.database = db.database;
  const conn = await mysql.createConnection(options);

  if (!process.env.DATABASE_URL) {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${db.database}\``);
    await conn.query(`USE \`${db.database}\``);
  }
  await conn.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

  const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM menu_items');
  if (n === 0) {
    await conn.query(
      'INSERT INTO menu_items (name, category, price_pkr, image_url) VALUES ?',
      [MENU.map(([name, cat, price, img]) => [name, cat, price, `/images/${img}.webp`])]
    );
    console.log(`Added ${MENU.length} menu items`);
  } else {
    console.log('Menu already has items, skipped');
  }

  // Point the seeded items at the photo files (older databases still have the .svg drawings).
  // Only rows still using the old /images/<slug>.svg are touched, so images set by the admin are kept.
  for (const [name, , , img] of MENU) {
    await conn.query(
      'UPDATE menu_items SET image_url = ? WHERE name = ? AND image_url = ?',
      [`/images/${img}.webp`, name, `/images/${img}.svg`]
    );
  }

  const [admins] = await conn.query('SELECT id FROM users WHERE email = ?', ['admin@campuseats.com']);
  if (admins.length === 0) {
    const hash = await bcrypt.hash('admin123', 10);
    await conn.query(
      'INSERT INTO users (name, roll_number, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      ['Kitchen Admin', 'ADMIN', 'admin@campuseats.com', hash, 'admin']
    );
    console.log('Created admin: admin@campuseats.com / admin123');
  } else {
    console.log('Admin already exists, skipped');
  }

  await conn.end();
  console.log('Database ready.');
})().catch((e) => {
  console.error("Seed failed:", e.code, e.errors ? e.errors.map(x => x.message) : e.message);
  process.exit(1);
});
