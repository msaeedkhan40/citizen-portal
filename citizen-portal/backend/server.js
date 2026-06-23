const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const citizenRoutes = require('./routes/citizenRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/citizenportal';

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/citizens', citizenRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  if (dbState === 1) {
    res.status(200).json({ status: 'OK', database: 'connected' });
  } else {
    res.status(500).json({ status: 'Error', database: 'disconnected', state: dbState });
  }
});

// Root endpoint info
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Citizen Portal API' });
});

// Start Server (only if not running inside a test environment)
if (process.env.NODE_ENV !== 'test') {
  mongoose.connect(MONGODB_URI)
    .then(() => {
      console.log('Successfully connected to MongoDB');
      app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error.message);
      process.exit(1);
    });
}

module.exports = app;
