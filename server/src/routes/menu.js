const router = require('express').Router();
const pool = require('../db');
const { wrap } = require('../validate');

// S2 - every item from the database, including sold-out ones (the page greys them out)
router.get('/', wrap(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, name, category, price_pkr, image_url, available FROM menu_items ORDER BY category, name'
  );
  res.json(rows.map((r) => ({
    id: r.id, name: r.name, category: r.category, price: r.price_pkr,
    imageUrl: r.image_url, available: !!r.available,
  })));
}));

module.exports = router;
