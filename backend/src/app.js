const express = require('express');

const app = express();

app.use(express.json());

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'StagePass API is running',
  });
});

module.exports = app;