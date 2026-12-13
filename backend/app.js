const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const bookingRoutes = require('./routes/bookings');

const app = express();

app.use(cors());
app.use(express.json());

// Health check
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
app.use('/api/bookings', bookingRoutes);

// Unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: 'API endpoint not found'
    });
});

// Error handling
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            message: 'Invalid JSON request'
        });
    }

    console.error(error);

    res.status(500).json({
        message: 'Internal server error'
    });
});

module.exports = app;