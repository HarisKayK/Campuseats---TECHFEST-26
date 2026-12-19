const pool = require('../db');

// One function used by both the student side and the admin side.
// Students pass userId (so they only ever get their OWN orders).
// Admins pass nothing (all orders) or a status filter.
async function fetchOrders({ userId, status, orderId } = {}) {
  const where = [];
  const params = [];
  if (userId) { where.push('o.user_id = ?'); params.push(userId); }
  if (status) { where.push('o.status = ?'); params.push(status); }
  if (orderId) { where.push('o.id = ?'); params.push(orderId); }

  const [orders] = await pool.query(
    `SELECT o.id, o.total_pkr, TIME_FORMAT(o.pickup_time, '%H:%i') AS pickup_time,
            o.status, o.created_at, u.name AS student_name, u.roll_number
     FROM orders o JOIN users u ON u.id = o.user_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY o.created_at DESC, o.id DESC`,
    params
  );
  if (orders.length === 0) return [];

  const [items] = await pool.query(
    'SELECT order_id, name, price_pkr, quantity FROM order_items WHERE order_id IN (?) ORDER BY id',
    [orders.map((o) => o.id)]
  );

  return orders.map((o) => ({
    id: o.id,
    orderNumber: `CE-${o.id}`,
    total: o.total_pkr,
    pickupTime: o.pickup_time,
    status: o.status,
    createdAt: o.created_at,
    studentName: o.student_name,
    rollNumber: o.roll_number,
    items: items
      .filter((i) => i.order_id === o.id)
      .map((i) => ({ name: i.name, price: i.price_pkr, quantity: i.quantity })),
  }));
}

module.exports = { fetchOrders };
