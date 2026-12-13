const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Server health check
app.get('/', (req, res) => {
    res.status(200).json({
        application: 'EventEase',
        message: 'EventEase API is running',
        status: 'success'
    });
});

// Authentication routes
app.use('/api/auth', authRoutes);

module.exports = app;