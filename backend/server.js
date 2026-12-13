// Fix MongoDB DNS resolution on Windows
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);

// Existing imports
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`StagePass server running on port ${PORT}`);
    });

  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();