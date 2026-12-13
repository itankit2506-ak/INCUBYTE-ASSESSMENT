const express = require('express');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(express.json());

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'StagePass API is running',
  });
});

// Authentication Routes
app.use('/api/auth', authRoutes);

module.exports = app;