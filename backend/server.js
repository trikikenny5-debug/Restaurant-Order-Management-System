const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const dishesRoutes = require('./routes/dishes');
const ordersRoutes = require('./routes/orders');
const dashboardRoutes = require('./routes/dashboard');
const publicRoutes = require('./routes/public');
const reservationsRoutes = require('./routes/reservations');

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploaded dish photos, e.g. http://localhost:5000/uploads/12345-photo.jpg
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/dishes', dishesRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/reservations', reservationsRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Restaurant Order Management API is running' });
});

// Basic error-handling middleware (must be defined last)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
