const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const [[{ totalOrders }]] = await pool.query(
      'SELECT COUNT(*) AS totalOrders FROM orders WHERE user_id = ?',
      [req.user.id]
    );

    const [[{ totalRevenue }]] = await pool.query(
      `SELECT COALESCE(SUM(total), 0) AS totalRevenue FROM orders
       WHERE user_id = ? AND status = 'Completed'`,
      [req.user.id]
    );

    const [bestSellerRows] = await pool.query(
      `SELECT d.name, SUM(oi.quantity) AS totalSold
       FROM order_items oi
       JOIN dishes d ON d.id = oi.dish_id
       JOIN orders o ON o.id = oi.order_id
       WHERE o.user_id = ? AND o.status = 'Completed'
       GROUP BY d.id
       ORDER BY totalSold DESC
       LIMIT 1`,
      [req.user.id]
    );

    res.json({
      totalOrders,
      totalRevenue,
      bestSellingDish: bestSellerRows[0] || null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching dashboard stats' });
  }
});

module.exports = router;
