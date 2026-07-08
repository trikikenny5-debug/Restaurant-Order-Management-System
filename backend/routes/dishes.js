const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');

// GET /api/dishes?search=pizza&category=Pizza
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = 'SELECT * FROM dishes WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND name LIKE ?';
      params.push(`%${search}%`);
    }
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    query += ' ORDER BY id DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching dishes' });
  }
});

// GET /api/dishes/:id
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM dishes WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Dish not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching dish' });
  }
});

// POST /api/dishes
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    if (!name || !price || !category) {
      return res.status(400).json({ error: 'name, price and category are required' });
    }
    const [result] = await pool.query(
      'INSERT INTO dishes (name, description, price, category) VALUES (?, ?, ?, ?)',
      [name, description || '', price, category]
    );
    res.status(201).json({ id: result.insertId, name, description, price, category });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating dish' });
  }
});

// PUT /api/dishes/:id
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    const [result] = await pool.query(
      'UPDATE dishes SET name = ?, description = ?, price = ?, category = ? WHERE id = ?',
      [name, description, price, category, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Dish not found' });
    res.json({ id: req.params.id, name, description, price, category });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating dish' });
  }
});

// DELETE /api/dishes/:id
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM dishes WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Dish not found' });
    res.json({ message: 'Dish deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting dish' });
  }
});

module.exports = router;
