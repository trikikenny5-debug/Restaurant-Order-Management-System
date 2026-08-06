const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');
const {
  isNonEmptyString,
  isPositiveInteger,
  isValidDateString,
  isValidTimeString,
  isValidPhone,
  isFutureDateTime,
  isWithinOperatingHours
} = require('../utils/validate');

// How many tables the restaurant has available per time slot.
// A real system would model individual tables/sizes; this is a simple
// per-slot cap suited to this app's scope.
const MAX_TABLES_PER_SLOT = 6;

// POST /api/reservations  (public — a client booking a table)
router.post('/', async (req, res) => {
  try {
    const { customer_name, phone, party_size, reservation_date, reservation_time, notes } = req.body;

    if (!isNonEmptyString(customer_name, 100)) {
      return res.status(400).json({ error: 'Please enter your name (max 100 characters)' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please enter a valid phone number' });
    }
    if (party_size !== undefined && !isPositiveInteger(party_size, 20)) {
      return res.status(400).json({ error: 'Party size must be between 1 and 20' });
    }
    if (!isValidDateString(reservation_date)) {
      return res.status(400).json({ error: 'Please choose a valid date' });
    }
    if (!isValidTimeString(reservation_time)) {
      return res.status(400).json({ error: 'Please choose a valid time' });
    }
    if (!isWithinOperatingHours(reservation_time)) {
      return res.status(400).json({ error: "We're open 10:00 AM to 12:00 AM (midnight) — please choose a time within our hours." });
    }
    if (!isFutureDateTime(reservation_date, reservation_time)) {
      return res.status(400).json({ error: 'Please choose a date and time that hasn\'t already passed' });
    }
    if (notes && (typeof notes !== 'string' || notes.length > 255)) {
      return res.status(400).json({ error: 'Notes must be under 255 characters' });
    }

    // Check table availability for this exact date + time slot
    const [[{ bookedCount }]] = await pool.query(
      `SELECT COUNT(*) AS bookedCount FROM reservations
       WHERE reservation_date = ? AND reservation_time = ? AND status != 'Cancelled'`,
      [reservation_date, reservation_time]
    );

    if (bookedCount >= MAX_TABLES_PER_SLOT) {
      return res.status(409).json({
        error: 'This time slot is fully booked. Please choose a different time.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO reservations (customer_name, phone, party_size, reservation_date, reservation_time, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [customer_name.trim(), phone.trim(), party_size || 2, reservation_date, reservation_time, notes || '']
    );

    res.status(201).json({ id: result.insertId, status: 'Pending' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating reservation' });
  }
});

// GET /api/reservations/lookup?phone=...  (public — find your bookings if you forgot the ID)
router.get('/lookup', async (req, res) => {
  try {
    const { phone } = req.query;
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please enter a valid phone number' });
    }

    const [rows] = await pool.query(
      `SELECT id, customer_name, party_size, reservation_date, reservation_time, status
       FROM reservations
       WHERE REPLACE(phone, ' ', '') = REPLACE(?, ' ', '') AND status != 'Cancelled'
       ORDER BY reservation_date, reservation_time`,
      [phone.trim()]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error looking up reservations' });
  }
});

// POST /api/reservations/cancel  (public — a client cancelling their own reservation)
router.post('/cancel', async (req, res) => {
  try {
    const { id, phone } = req.body;
    if (!isPositiveInteger(id)) {
      return res.status(400).json({ error: 'Please enter a valid reservation ID' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please enter a valid phone number' });
    }

    const [rows] = await pool.query('SELECT * FROM reservations WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'No reservation found with that ID' });
    }

    const reservation = rows[0];
    if (reservation.phone.replace(/\s+/g, '') !== phone.replace(/\s+/g, '')) {
      return res.status(403).json({ error: 'Phone number does not match this reservation' });
    }

    if (reservation.status === 'Cancelled') {
      return res.status(400).json({ error: 'This reservation is already cancelled' });
    }

    await pool.query('UPDATE reservations SET status = ? WHERE id = ?', ['Cancelled', id]);
    res.json({ id, status: 'Cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error cancelling reservation' });
  }
});

// GET /api/reservations  (staff only — view all reservations)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM reservations ORDER BY reservation_date, reservation_time'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching reservations' });
  }
});

// PUT /api/reservations/:id/status  (staff only — confirm/cancel)
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const [result] = await pool.query(
      'UPDATE reservations SET status = ? WHERE id = ?',
      [status, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Reservation not found' });

    res.json({ id: req.params.id, status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating reservation' });
  }
});

module.exports = router;
