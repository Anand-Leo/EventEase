const express = require('express');
const db = require('../database/db');

const {
    authenticate,
    requireAdmin
} = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

// Validate event data
function validateEvent(data) {
    const {
        event_code,
        name,
        venue,
        category,
        event_date,
        ticket_price,
        seats_available
    } = data;

    const textFields = [
        event_code,
        name,
        venue,
        category,
        event_date
    ];

    if (textFields.some(
        field => typeof field !== 'string' || !field.trim()
    )) {
        return 'All event fields are required';
    }

    if (!Number.isFinite(Date.parse(event_date))) {
        return 'Invalid event date';
    }

    if (
        typeof ticket_price !== 'number' ||
        !Number.isFinite(ticket_price) ||
        ticket_price < 0
    ) {
        return 'Ticket price must be a non-negative number';
    }

    if (
        !Number.isSafeInteger(seats_available) ||
        seats_available < 0
    ) {
        return 'Seats must be a non-negative whole number';
    }

    return null;
}

// Create an event - Admin only
router.post('/', requireAdmin, (req, res) => {
    try {
        const data = req.body || {};
        const validationError = validateEvent(data);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const result = db.prepare(`
            INSERT INTO events (
                event_code, name, venue, category,
                event_date, ticket_price, seats_available
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
            data.event_code.trim().toUpperCase(),
            data.name.trim(),
            data.venue.trim(),
            data.category.trim(),
            new Date(data.event_date).toISOString(),
            data.ticket_price,
            data.seats_available
        );

        const event = db.prepare(
            'SELECT * FROM events WHERE id = ?'
        ).get(result.lastInsertRowid);

        return res.status(201).json(event);

    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({
                message: 'Event code already exists'
            });
        }

        console.error(error);

        return res.status(500).json({
            message: 'Unable to create event'
        });
    }
});

// Get all upcoming events
router.get('/', (req, res) => {
    const events = db.prepare(`
        SELECT * FROM events
        WHERE event_date > ?
        ORDER BY event_date ASC
    `).all(new Date().toISOString());

    res.json(events);
});

// Search and filter events
router.get('/search', (req, res) => {
    const {
        name,
        venue,
        category,
        startDate,
        endDate,
        minPrice,
        maxPrice
    } = req.query;

    let sql = `
        SELECT * FROM events
        WHERE event_date > ?
    `;

    const params = [new Date().toISOString()];

    const filters = [
        ['name', name],
        ['venue', venue],
        ['category', category]
    ];

    for (const [column, value] of filters) {
        if (value !== undefined) {
            if (typeof value !== 'string') {
                return res.status(400).json({
                    message: 'Invalid search filter'
                });
            }

            sql += ` AND ${column} LIKE ?`;
            params.push(`%${value}%`);
        }
    }

    if (startDate !== undefined) {
        if (
            typeof startDate !== 'string' ||
            !Number.isFinite(Date.parse(startDate))
        ) {
            return res.status(400).json({
                message: 'Invalid start date'
            });
        }

        sql += ' AND event_date >= ?';
        params.push(new Date(startDate).toISOString());
    }

    if (endDate !== undefined) {
        if (
            typeof endDate !== 'string' ||
            !Number.isFinite(Date.parse(endDate))
        ) {
            return res.status(400).json({
                message: 'Invalid end date'
            });
        }

        sql += ' AND event_date <= ?';
        params.push(new Date(endDate).toISOString());
    }

    if (minPrice !== undefined) {
        if (
            typeof minPrice !== 'string' ||
            !minPrice.trim() ||
            !Number.isFinite(Number(minPrice)) ||
            Number(minPrice) < 0
        ) {
            return res.status(400).json({
                message: 'Invalid minimum price'
            });
        }

        sql += ' AND ticket_price >= ?';
        params.push(Number(minPrice));
    }

    if (maxPrice !== undefined) {
        if (
            typeof maxPrice !== 'string' ||
            !maxPrice.trim() ||
            !Number.isFinite(Number(maxPrice)) ||
            Number(maxPrice) < 0
        ) {
            return res.status(400).json({
                message: 'Invalid maximum price'
            });
        }

        sql += ' AND ticket_price <= ?';
        params.push(Number(maxPrice));
    }

    sql += ' ORDER BY event_date ASC';

    const events = db.prepare(sql).all(...params);

    res.json(events);
});

// Update event - Admin only
router.put('/:id', requireAdmin, (req, res) => {
    try {
        const existing = db.prepare(
            'SELECT * FROM events WHERE id = ?'
        ).get(req.params.id);

        if (!existing) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        const data = {
            ...existing,
            ...req.body
        };

        const validationError = validateEvent(data);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        db.prepare(`
            UPDATE events SET
                event_code = ?,
                name = ?,
                venue = ?,
                category = ?,
                event_date = ?,
                ticket_price = ?,
                seats_available = ?
            WHERE id = ?
        `).run(
            data.event_code.trim().toUpperCase(),
            data.name.trim(),
            data.venue.trim(),
            data.category.trim(),
            new Date(data.event_date).toISOString(),
            data.ticket_price,
            data.seats_available,
            req.params.id
        );

        const updatedEvent = db.prepare(
            'SELECT * FROM events WHERE id = ?'
        ).get(req.params.id);

        res.json(updatedEvent);

    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({
                message: 'Event code already exists'
            });
        }

        console.error(error);

        res.status(500).json({
            message: 'Unable to update event'
        });
    }
});

// Delete event - Admin only
router.delete('/:id', requireAdmin, (req, res) => {
    const event = db.prepare(
        'SELECT * FROM events WHERE id = ?'
    ).get(req.params.id);

    if (!event) {
        return res.status(404).json({
            message: 'Event not found'
        });
    }

    const booking = db.prepare(`
        SELECT id FROM bookings
        WHERE event_id = ?
        LIMIT 1
    `).get(req.params.id);

    if (booking) {
        return res.status(409).json({
            message: 'Cannot delete an event with booking history'
        });
    }

    db.prepare(
        'DELETE FROM events WHERE id = ?'
    ).run(req.params.id);

    res.json({
        message: 'Event deleted successfully'
    });
});

// Add available seats - Admin only
router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const { seats } = req.body || {};

    if (!Number.isSafeInteger(seats) || seats <= 0) {
        return res.status(400).json({
            message: 'Seats must be a positive whole number'
        });
    }

    const event = db.prepare(
        'SELECT * FROM events WHERE id = ?'
    ).get(req.params.id);

    if (!event) {
        return res.status(404).json({
            message: 'Event not found'
        });
    }

    if (!Number.isSafeInteger(event.seats_available + seats)) {
        return res.status(400).json({
            message: 'Seat limit exceeded'
        });
    }

    db.prepare(`
        UPDATE events
        SET seats_available = seats_available + ?
        WHERE id = ?
    `).run(seats, req.params.id);

    res.json(
        db.prepare(
            'SELECT * FROM events WHERE id = ?'
        ).get(req.params.id)
    );
});

// Book tickets
router.post('/:id/book', (req, res) => {
    const { tickets } = req.body || {};

    if (!Number.isSafeInteger(tickets) || tickets <= 0) {
        return res.status(400).json({
            message: 'Invalid ticket quantity'
        });
    }

    const bookTickets = db.transaction(() => {
        const event = db.prepare(
            'SELECT * FROM events WHERE id = ?'
        ).get(req.params.id);

        if (!event) {
            return {
                status: 404,
                message: 'Event not found'
            };
        }

        if (new Date(event.event_date) <= new Date()) {
            return {
                status: 400,
                message: 'Event has already started'
            };
        }

        if (tickets > event.seats_available) {
            return {
                status: 400,
                message: 'Not enough available seats'
            };
        }

        const totalPrice = Math.round(
            event.ticket_price * tickets * 100
        ) / 100;

        if (!Number.isFinite(totalPrice)) {
            return {
                status: 400,
                message: 'Invalid total price'
            };
        }

        db.prepare(`
            UPDATE events
            SET seats_available = seats_available - ?
            WHERE id = ?
        `).run(tickets, event.id);

        const result = db.prepare(`
            INSERT INTO bookings (
                user_id,
                event_id,
                tickets,
                total_price,
                status
            )
            VALUES (?, ?, ?, ?, 'confirmed')
        `).run(
            req.user.id,
            event.id,
            tickets,
            totalPrice
        );

        return {
            status: 201,
            booking: db.prepare(`
                SELECT * FROM bookings WHERE id = ?
            `).get(result.lastInsertRowid)
        };
    });

    try {
        const result = bookTickets.immediate();

        if (result.status !== 201) {
            return res.status(result.status).json({
                message: result.message
            });
        }

        res.status(201).json(result.booking);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Booking failed'
        });
    }
});

module.exports = router;