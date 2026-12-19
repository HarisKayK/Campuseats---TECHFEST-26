const router = require('express').Router();
const pool = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { fetchOrders } = require('../services/orders');
const { str, wrap, badRequest } = require('../validate');

// A1 - EVERYTHING below needs a logged-in admin. Checked on the server, not just hidden in the UI.
router.use(requireAuth, requireAdmin);

const STATUS_FLOW = ['Pending', 'Preparing', 'Ready', 'Collected'];

/* ---------- A3 + A4: orders ---------- */

router.get('/orders', wrap(async (req, res) => {
  const status = STATUS_FLOW.includes(req.query.status) ? req.query.status : undefined;
  res.json(await fetchOrders({ status }));
}));

// A4 - move an order exactly one step forward
router.patch('/orders/:id/status', wrap(async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await pool.query('SELECT status FROM orders WHERE id = ?', [id]);
  if (rows.length === 0) return res.status(404).json({ message: 'Order not found' });

  const next = STATUS_FLOW[STATUS_FLOW.indexOf(rows[0].status) + 1];
  if (!next) return res.status(400).json({ message: 'This order is already collected' });
  if (req.body.status !== next) {
    return res.status(400).json({ message: `Next step must be "${next}"` });
  }

  await pool.query('UPDATE orders SET status = ? WHERE id = ?', [next, id]);
  const [order] = await fetchOrders({ orderId: id });
  res.json(order);
}));

/* ---------- A2: menu management ---------- */

function readMenuBody(body) {
  const name = str(body.name);
  const category = str(body.category);
  const imageUrl = str(body.imageUrl) || '/images/placeholder.svg';
  const price = Number(body.price);
  const errors = {};

  if (!name) errors.name = 'Name is required';
  else if (name.length > 100) errors.name = 'Name is too long';
  if (!category) errors.category = 'Category is required';
  else if (category.length > 50) errors.category = 'Category is too long';
  if (body.price === '' || body.price === null || body.price === undefined || Number.isNaN(price)) {
    errors.price = 'Price is required';
  } else if (!Number.isInteger(price) || price <= 0) {
    errors.price = 'Price must be a whole number above 0';
  } else if (price > 100000) {
    errors.price = 'Price is too high';
  }
  if (imageUrl.length > 255) errors.imageUrl = 'Image link is too long';

  return { errors, data: { name, category, price, imageUrl, available: body.available === false ? 0 : 1 } };
}

const toItem = (r) => ({
  id: r.id, name: r.name, category: r.category, price: r.price_pkr, imageUrl: r.image_url, available: !!r.available,
});

router.post('/menu', wrap(async (req, res) => {
  const { errors, data } = readMenuBody(req.body);
  if (Object.keys(errors).length) return badRequest(res, errors);
  const [result] = await pool.query(
    'INSERT INTO menu_items (name, category, price_pkr, image_url, available) VALUES (?, ?, ?, ?, ?)',
    [data.name, data.category, data.price, data.imageUrl, data.available]
  );
  const [rows] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [result.insertId]);
  res.status(201).json(toItem(rows[0]));
}));

router.put('/menu/:id', wrap(async (req, res) => {
  const { errors, data } = readMenuBody(req.body);
  if (Object.keys(errors).length) return badRequest(res, errors);
  const [result] = await pool.query(
    'UPDATE menu_items SET name=?, category=?, price_pkr=?, image_url=?, available=? WHERE id=?',
    [data.name, data.category, data.price, data.imageUrl, data.available, req.params.id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ message: 'Item not found' });
  const [rows] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [req.params.id]);
  res.json(toItem(rows[0]));
}));

// available <-> sold out
router.patch('/menu/:id/availability', wrap(async (req, res) => {
  if (typeof req.body.available !== 'boolean') {
    return res.status(400).json({ message: 'available must be true or false' });
  }
  const [result] = await pool.query('UPDATE menu_items SET available = ? WHERE id = ?', [req.body.available ? 1 : 0, req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: 'Item not found' });
  const [rows] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [req.params.id]);
  res.json(toItem(rows[0]));
}));

router.delete('/menu/:id', wrap(async (req, res) => {
  const [result] = await pool.query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: 'Item not found' });
  res.json({ ok: true });
}));

module.exports = router;
