const express = require('express');
const db = require('../database/db');

const {
    authenticate,
    requireAdmin
} = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

// View personal bookings
router.get('/me', (req, res) => {
    const bookings = db.prepare(`
        SELECT
            b.*,
            e.name AS event_name,
            e.event_code,
            e.venue,
            e.category,
            e.event_date
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.user_id = ?
        ORDER BY b.booking_date DESC, b.id DESC
    `).all(req.user.id);

    res.json(bookings);
});

// View all bookings - Admin only
router.get('/', requireAdmin, (req, res) => {
    const bookings = db.prepare(`
        SELECT
            b.*,
            u.name AS customer_name,
            u.email AS customer_email,
            e.name AS event_name,
            e.event_code,
            e.venue,
            e.event_date
        FROM bookings b
        JOIN users u ON b.user_id = u.id
        JOIN events e ON b.event_id = e.id
        ORDER BY b.booking_date DESC, b.id DESC
    `).all();

    res.json(bookings);
});

// Cancel a booking
router.post('/:id/cancel', (req, res) => {
    const cancelBooking = db.transaction(() => {
        const booking = db.prepare(`
            SELECT b.*, e.event_date
            FROM bookings b
            JOIN events e ON b.event_id = e.id
            WHERE b.id = ?
        `).get(req.params.id);

        if (!booking) {
            return {
                status: 404,
                message: 'Booking not found'
            };
        }

        if (booking.user_id !== req.user.id) {
            return {
                status: 403,
                message: 'You cannot cancel this booking'
            };
        }

        if (booking.status === 'cancelled') {
            return {
                status: 400,
                message: 'Booking is already cancelled'
            };
        }

        if (new Date(booking.event_date) <= new Date()) {
            return {
                status: 400,
                message: 'Cannot cancel after the event starts'
            };
        }

        db.prepare(`
            UPDATE bookings
            SET status = 'cancelled'
            WHERE id = ?
        `).run(booking.id);

        db.prepare(`
            UPDATE events
            SET seats_available = seats_available + ?
            WHERE id = ?
        `).run(booking.tickets, booking.event_id);

        return {
            status: 200,
            message: 'Booking cancelled successfully'
        };
    });

    try {
        const result = cancelBooking.immediate();

        res.status(result.status).json({
            message: result.message
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Cancellation failed'
        });
    }
});

module.exports = router;