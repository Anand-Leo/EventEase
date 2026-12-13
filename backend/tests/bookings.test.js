const request = require('supertest');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

process.env.JWT_SECRET = 'eventease-test-secret-only';

const app = require('../app');

let adminToken;
let userToken;
let otherToken;
let eventId;

const eventData = {
    event_code: 'EVT100',
    name: 'Live Music Festival',
    venue: 'New Delhi',
    category: 'Concert',
    event_date: '2035-12-25T18:00:00.000Z',
    ticket_price: 500,
    seats_available: 10
};

function createUser(name, email, role) {
    const result = db.prepare(`
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, ?)
    `).run(name, email, 'test-password', role);

    return jwt.sign(
        { id: result.lastInsertRowid, role },
        process.env.JWT_SECRET
    );
}

beforeEach(() => {
    db.prepare('DELETE FROM bookings').run();
    db.prepare('DELETE FROM events').run();
    db.prepare('DELETE FROM users').run();

    adminToken = createUser(
        'Admin', 'admin@example.com', 'admin'
    );

    userToken = createUser(
        'Customer', 'user@example.com', 'user'
    );

    otherToken = createUser(
        'Other User', 'other@example.com', 'user'
    );

    const result = db.prepare(`
        INSERT INTO events (
            event_code, name, venue, category,
            event_date, ticket_price, seats_available
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
        eventData.event_code,
        eventData.name,
        eventData.venue,
        eventData.category,
        eventData.event_date,
        eventData.ticket_price,
        eventData.seats_available
    );

    eventId = result.lastInsertRowid;
});

afterAll(() => {
    db.close();
});

function availableSeats() {
    return db.prepare(`
        SELECT seats_available FROM events WHERE id = ?
    `).get(eventId).seats_available;
}

function book(tickets) {
    return request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets });
}

function cancel(bookingId, token = userToken) {
    return request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`);
}

describe('Event Administration', () => {

    test('admin can update an event', async () => {
        const response = await request(app)
            .put(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                ...eventData,
                name: 'Updated Music Festival'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.name)
            .toBe('Updated Music Festival');
    });

    test('admin can delete an event', async () => {
        const response = await request(app)
            .delete(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);

        const event = db.prepare(
            'SELECT * FROM events WHERE id = ?'
        ).get(eventId);

        expect(event).toBeUndefined();
    });

    test('admin can add seats', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/add-seats`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ seats: 20 });

        expect(response.statusCode).toBe(200);
        expect(availableSeats()).toBe(30);
    });

    test('normal user cannot add seats', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/add-seats`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ seats: 20 });

        expect(response.statusCode).toBe(403);
        expect(availableSeats()).toBe(10);
    });

});

describe('Ticket Booking API', () => {

    test('user can book tickets successfully', async () => {
        const response = await book(2);

        expect(response.statusCode).toBe(201);
        expect(availableSeats()).toBe(8);
        expect(response.body.total_price).toBe(1000);
        expect(response.body.status).toBe('confirmed');
    });

    test.each([0, -1, 1.5, 11, '2'])(
        'rejects invalid ticket count: %s',
        async (tickets) => {
            const response = await book(tickets);

            expect(response.statusCode).toBe(400);
            expect(availableSeats()).toBe(10);
        }
    );

    test('cannot book a past event', async () => {
        db.prepare(`
            UPDATE events SET event_date = ? WHERE id = ?
        `).run('2020-01-01T10:00:00.000Z', eventId);

        const response = await book(2);

        expect(response.statusCode).toBe(400);
        expect(availableSeats()).toBe(10);
    });

    test('user can view personal bookings', async () => {
        await book(2);

        const response = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);
    });

    test('user can cancel a booking and restore seats', async () => {
        const booking = await book(2);

        expect(booking.statusCode).toBe(201);

        const response = await cancel(booking.body.id);

        expect(response.statusCode).toBe(200);
        expect(availableSeats()).toBe(10);

        const record = db.prepare(`
            SELECT status FROM bookings WHERE id = ?
        `).get(booking.body.id);

        expect(record.status).toBe('cancelled');
    });

    test('cannot cancel the same booking twice', async () => {
        const booking = await book(2);

        expect(booking.statusCode).toBe(201);

        await cancel(booking.body.id);

        const response = await cancel(booking.body.id);

        expect(response.statusCode).toBe(400);
        expect(availableSeats()).toBe(10);
    });

    test('cannot cancel another user booking', async () => {
        const booking = await book(2);

        expect(booking.statusCode).toBe(201);

        const response = await cancel(
            booking.body.id, otherToken
        );

        expect(response.statusCode).toBe(403);
        expect(availableSeats()).toBe(8);
    });

    test('cannot cancel after the event starts', async () => {
        const booking = await book(2);

        expect(booking.statusCode).toBe(201);

        db.prepare(`
            UPDATE events SET event_date = ? WHERE id = ?
        `).run('2020-01-01T10:00:00.000Z', eventId);

        const response = await cancel(booking.body.id);

        expect(response.statusCode).toBe(400);
        expect(availableSeats()).toBe(8);
    });


});
describe('Additional Business Rules', () => {

    test('rejects duplicate event code during update', async () => {
        const created = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                ...eventData,
                event_code: 'EVT200'
            });

        expect(created.statusCode).toBe(201);

        const response = await request(app)
            .put(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ event_code: 'EVT200' });

        expect(response.statusCode).toBe(409);
    });

    test('normal user cannot update events', async () => {
        const response = await request(app)
            .put(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ name: 'Unauthorized update' });

        expect(response.statusCode).toBe(403);
    });

    test('normal user cannot delete events', async () => {
        const response = await request(app)
            .delete(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(403);
    });

    test.each([0, -5, 1.5, '10'])(
        'rejects invalid additional seats: %s',
        async (seats) => {
            const response = await request(app)
                .post(`/api/events/${eventId}/add-seats`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ seats });

            expect(response.statusCode).toBe(400);
            expect(availableSeats()).toBe(10);
        }
    );

    test('prevents concurrent overbooking', async () => {
        const responses = await Promise.all([
            book(7),
            book(7)
        ]);

        const statuses = responses
            .map(response => response.statusCode)
            .sort();

        expect(statuses).toEqual([201, 400]);
        expect(availableSeats()).toBe(3);
    });

    test('cannot book a sold-out event', async () => {
        const firstBooking = await book(10);

        expect(firstBooking.statusCode).toBe(201);

        const response = await book(1);

        expect(response.statusCode).toBe(400);
        expect(availableSeats()).toBe(0);
    });

    test('booking price remains unchanged after event price update',
        async () => {

        const booking = await book(2);

        expect(booking.statusCode).toBe(201);

        const updated = await request(app)
            .put(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ ticket_price: 1000 });

        expect(updated.statusCode).toBe(200);

        const response = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body[0].total_price).toBe(1000);
    });

    test('users cannot view other customer bookings', async () => {
        const booking = await book(2);

        expect(booking.statusCode).toBe(201);

        const response = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${otherToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(0);
    });

    test('admin can view all bookings', async () => {
        const booking = await book(2);

        expect(booking.statusCode).toBe(201);

        const response = await request(app)
            .get('/api/bookings')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);
    });

    test('customer cannot access admin booking records', async () => {
        const response = await request(app)
            .get('/api/bookings')
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(403);
    });

    test('cannot delete event with booking history', async () => {
        const booking = await book(2);

        expect(booking.statusCode).toBe(201);

        const response = await request(app)
            .delete(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(409);
    });

    test('past events are excluded from upcoming events', async () => {
        db.prepare(`
            UPDATE events SET event_date = ? WHERE id = ?
        `).run('2020-01-01T10:00:00.000Z', eventId);

        const response = await request(app)
            .get('/api/events')
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(0);
    });

    test('filters events by venue, category, price and date',
        async () => {

        const response = await request(app)
            .get('/api/events/search')
            .query({
                venue: 'Delhi',
                category: 'Concert',
                minPrice: 400,
                maxPrice: 600,
                startDate: '2035-01-01',
                endDate: '2035-12-31'
            })
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);
    });

});