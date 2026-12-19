const router = require('express').Router();
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');
const { fetchOrders } = require('../services/orders');
const { wrap, badRequest } = require('../validate');

router.use(requireAuth); // every order route needs a logged-in user

// S3 - place an order
router.post('/', wrap(async (req, res) => {
  const { items, pickupTime } = req.body;
  const errors = {};

  // pickup time must look like HH:MM and be between 12:00 and 15:00
  if (typeof pickupTime !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(pickupTime)) {
    errors.pickupTime = 'Choose a pickup time';
  } else if (pickupTime < '12:00' || pickupTime > '15:00') {
    errors.pickupTime = 'Pickup time must be between 12:00 PM and 3:00 PM';
  }

  // cart must not be empty; merge repeated items; check each quantity
  const wanted = new Map(); // menuItemId -> quantity
  if (!Array.isArray(items) || items.length === 0) {
    errors.items = 'Your cart is empty';
  } else {
    for (const it of items) {
      const id = Number(it && it.menuItemId);
      const qty = Number(it && it.quantity);
      if (!Number.isInteger(id) || id < 1 || !Number.isInteger(qty) || qty < 1 || qty > 20) {
        errors.items = 'Each item needs a quantity between 1 and 20';
        break;
      }
      wanted.set(id, (wanted.get(id) || 0) + qty);
    }
  }
  if (Object.keys(errors).length) return badRequest(res, errors, Object.values(errors)[0]);

  // Prices come from the DATABASE, never from the browser. A user cannot change a price.
  const [rows] = await pool.query(
    'SELECT id, name, price_pkr, available FROM menu_items WHERE id IN (?)',
    [[...wanted.keys()]]
  );
  if (rows.length !== wanted.size) {
    return badRequest(res, { items: 'Some items no longer exist' }, 'Some items no longer exist, please refresh the menu');
  }
  const soldOut = rows.filter((r) => !r.available).map((r) => r.name);
  if (soldOut.length) {
    return badRequest(res, { items: 'Sold out' }, `Sold out: ${soldOut.join(', ')}. Remove it from your cart.`);
  }

  const lines = rows.map((r) => ({ ...r, quantity: wanted.get(r.id) }));
  const total = lines.reduce((sum, l) => sum + l.price_pkr * l.quantity, 0);

  // A transaction = all-or-nothing. If saving the items fails, the order is not saved either.
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      'INSERT INTO orders (user_id, total_pkr, pickup_time) VALUES (?, ?, ?)',
      [req.user.id, total, pickupTime + ':00']
    );
    await conn.query(
      'INSERT INTO order_items (order_id, menu_item_id, name, price_pkr, quantity) VALUES ?',
      [lines.map((l) => [result.insertId, l.id, l.name, l.price_pkr, l.quantity])]
    );
    await conn.commit();
    const [order] = await fetchOrders({ orderId: result.insertId });
    res.status(201).json(order);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}));

// S4 + S5 - the logged-in student's own orders (userId comes from the token, not from the URL)
router.get('/', wrap(async (req, res) => {
  res.json(await fetchOrders({ userId: req.user.id }));
}));

module.exports = router;
