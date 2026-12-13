const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');

const app = express();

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

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);

module.exports = app;