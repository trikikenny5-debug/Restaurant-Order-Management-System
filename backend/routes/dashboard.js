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

    // Order status breakdown — for the doughnut chart
    const [statusRows] = await pool.query(
      `SELECT status, COUNT(*) AS count FROM orders WHERE user_id = ? GROUP BY status`,
      [req.user.id]
    );
    const statusBreakdown = { Pending: 0, 'In Progress': 0, Completed: 0 };
    statusRows.forEach(r => { statusBreakdown[r.status] = r.count; });

    // Revenue for the last 7 days — for the trend line chart
    const [revenueRows] = await pool.query(
      `SELECT DATE(created_at) AS day, COALESCE(SUM(total), 0) AS revenue
       FROM orders
       WHERE user_id = ? AND status = 'Completed'
         AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY DATE(created_at)
       ORDER BY day`,
      [req.user.id]
    );
    // Fill in every day of the last 7, even ones with zero revenue
    const revenueByDay = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toISOString().slice(0, 10);
      const match = revenueRows.find(r => r.day.toISOString().slice(0, 10) === dayStr);
      revenueByDay.push({ day: dayStr, revenue: match ? parseFloat(match.revenue) : 0 });
    }

    // Top 5 dishes by quantity sold — for the bar chart
    const [topDishRows] = await pool.query(
      `SELECT d.name, SUM(oi.quantity) AS qty
       FROM order_items oi
       JOIN dishes d ON d.id = oi.dish_id
       JOIN orders o ON o.id = oi.order_id
       WHERE o.user_id = ? AND o.status = 'Completed'
       GROUP BY d.id
       ORDER BY qty DESC
       LIMIT 5`,
      [req.user.id]
    );

    res.json({
      totalOrders,
      totalRevenue,
      bestSellingDish: bestSellerRows[0] || null,
      statusBreakdown,
      revenueByDay,
      topDishes: topDishRows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching dashboard stats' });
  }
});

module.exports = router;
