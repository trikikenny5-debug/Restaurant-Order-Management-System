const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/public/dishes?search=&category=  (no auth — customer-facing menu)
router.get('/dishes', async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = 'SELECT id, name, description, price, category, image_url FROM dishes WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND name LIKE ?';
      params.push(`%${search}%`);
    }
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    query += ' ORDER BY category, name';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching menu' });
  }
});

// GET /api/public/top-dishes  (no auth — homepage "Top-Selling Dishes" teaser)
router.get('/top-dishes', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 3, 10);
    const [rows] = await pool.query(
      `SELECT d.id, d.name, d.description, d.price, d.category, d.image_url,
              SUM(oi.quantity) AS totalSold
       FROM order_items oi
       JOIN dishes d ON d.id = oi.dish_id
       JOIN orders o ON o.id = oi.order_id
       WHERE o.status = 'Completed'
       GROUP BY d.id
       ORDER BY totalSold DESC
       LIMIT ?`,
      [limit]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching top dishes' });
  }
});

module.exports = router;
