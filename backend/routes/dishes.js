const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const { isNonEmptyString, isPositiveNumber } = require('../utils/validate');

// Store uploaded dish photos in backend/uploads with a unique filename
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname).toLowerCase());
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    if (allowed.includes(path.extname(file.originalname).toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (jpg, png, webp, gif) are allowed'));
    }
  }
});

// POST /api/dishes/upload-image  (staff only — upload a dish photo)
router.post('/upload-image', authenticateToken, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No image file was provided' });
    }
    res.json({ url: `uploads/${req.file.filename}` });
  });
});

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
    const { name, description, price, category, image_url } = req.body;

    if (!isNonEmptyString(name, 100)) {
      return res.status(400).json({ error: 'Dish name is required (max 100 characters)' });
    }
    if (!isNonEmptyString(category, 50)) {
      return res.status(400).json({ error: 'Category is required (max 50 characters)' });
    }
    if (!isPositiveNumber(price, 10000)) {
      return res.status(400).json({ error: 'Price must be a positive number (up to 10,000)' });
    }
    if (description && (typeof description !== 'string' || description.length > 1000)) {
      return res.status(400).json({ error: 'Description must be under 1000 characters' });
    }

    const [result] = await pool.query(
      'INSERT INTO dishes (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), description || '', price, category.trim(), image_url || null]
    );
    res.status(201).json({ id: result.insertId, name, description, price, category, image_url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating dish' });
  }
});

// PUT /api/dishes/:id
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, description, price, category, image_url } = req.body;

    if (!isNonEmptyString(name, 100)) {
      return res.status(400).json({ error: 'Dish name is required (max 100 characters)' });
    }
    if (!isNonEmptyString(category, 50)) {
      return res.status(400).json({ error: 'Category is required (max 50 characters)' });
    }
    if (!isPositiveNumber(price, 10000)) {
      return res.status(400).json({ error: 'Price must be a positive number (up to 10,000)' });
    }
    if (description && (typeof description !== 'string' || description.length > 1000)) {
      return res.status(400).json({ error: 'Description must be under 1000 characters' });
    }

    const [result] = await pool.query(
      'UPDATE dishes SET name = ?, description = ?, price = ?, category = ?, image_url = ? WHERE id = ?',
      [name.trim(), description, price, category.trim(), image_url || null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Dish not found' });
    res.json({ id: req.params.id, name, description, price, category, image_url });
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
