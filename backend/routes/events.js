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

module.exports = router;