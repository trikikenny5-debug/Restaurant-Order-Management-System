const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');
const { isPositiveInteger } = require('../utils/validate');

// POST /api/orders  body: { items: [{ dishId, quantity }] }
router.post('/', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order must include at least one item' });
    }
    if (items.length > 50) {
      return res.status(400).json({ error: 'An order can include at most 50 line items' });
    }
    for (const item of items) {
      if (!isPositiveInteger(item.dishId)) {
        return res.status(400).json({ error: 'Each item must have a valid dish' });
      }
      if (item.quantity !== undefined && !isPositiveInteger(item.quantity, 50)) {
        return res.status(400).json({ error: 'Quantity must be a whole number between 1 and 50' });
      }
    }

    await connection.beginTransaction();

    const [orderResult] = await connection.query(
      'INSERT INTO orders (user_id, status, total) VALUES (?, ?, ?)',
      [req.user.id, 'Pending', 0]
    );
    const orderId = orderResult.insertId;

    let total = 0;
    for (const item of items) {
      const [dishRows] = await connection.query('SELECT * FROM dishes WHERE id = ?', [item.dishId]);
      if (dishRows.length === 0) {
        throw new Error(`Dish ${item.dishId} not found`);
      }
      const dish = dishRows[0];
      const quantity = item.quantity || 1;
      const lineTotal = parseFloat(dish.price) * quantity;
      total += lineTotal;

      await connection.query(
        'INSERT INTO order_items (order_id, dish_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderId, dish.id, quantity, dish.price]
      );
    }

    await connection.query('UPDATE orders SET total = ? WHERE id = ?', [total, orderId]);
    await connection.commit();

    res.status(201).json({ id: orderId, total, status: 'Pending' });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ error: err.message || 'Server error creating order' });
  } finally {
    connection.release();
  }
});

// GET /api/orders
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching orders' });
  }
});

// GET /api/orders/:id  (with line items)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [orderRows] = await pool.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (orderRows.length === 0) return res.status(404).json({ error: 'Order not found' });

    const [itemRows] = await pool.query(
      `SELECT oi.id, oi.quantity, oi.unit_price, d.name AS dish_name
       FROM order_items oi
       JOIN dishes d ON d.id = oi.dish_id
       WHERE oi.order_id = ?`,
      [req.params.id]
    );

    res.json({ ...orderRows[0], items: itemRows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching order' });
  }
});

// PUT /api/orders/:id/status  body: { status }
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const [result] = await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Order not found' });

    res.json({ id: req.params.id, status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating order status' });
  }
});

module.exports = router;
