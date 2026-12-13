const request = require('supertest');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

process.env.JWT_SECRET = 'eventease-test-secret-only';

const app = require('../app');

let adminToken;
let userToken;

const eventData = {
    event_code: 'EVT001',
    name: 'Music Festival',
    venue: 'New Delhi',
    category: 'Concert',
    event_date: '2035-12-25T18:00:00.000Z',
    ticket_price: 499,
    seats_available: 100
};

beforeEach(() => {
    db.prepare('DELETE FROM bookings').run();
    db.prepare('DELETE FROM events').run();
    db.prepare('DELETE FROM users').run();

    const insertUser = db.prepare(`
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, ?)
    `);

    const admin = insertUser.run(
        'Admin',
        'admin@example.com',
        'test-password',
        'admin'
    );

    const user = insertUser.run(
        'Customer',
        'user@example.com',
        'test-password',
        'user'
    );

    adminToken = jwt.sign(
        { id: admin.lastInsertRowid, role: 'admin' },
        process.env.JWT_SECRET
    );

    userToken = jwt.sign(
        { id: user.lastInsertRowid, role: 'user' },
        process.env.JWT_SECRET
    );
});

afterAll(() => {
    db.close();
});

describe('Event Management API', () => {

    test('should reject requests without a token', async () => {
        const response = await request(app)
            .get('/api/events');

        expect(response.statusCode).toBe(401);
    });

    test('should reject invalid tokens', async () => {
        const response = await request(app)
            .get('/api/events')
            .set('Authorization', 'Bearer invalid-token');

        expect(response.statusCode).toBe(401);
    });

    test('should allow admin to create an event', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(eventData);

        expect(response.statusCode).toBe(201);
    });

    test('should prevent normal users from creating events', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${userToken}`)
            .send(eventData);

        expect(response.statusCode).toBe(403);
    });

    test('should reject duplicate event codes', async () => {
        await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(eventData);

        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(eventData);

        expect(response.statusCode).toBe(409);
    });

    test('should return upcoming events', async () => {
        await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(eventData);

        const response = await request(app)
            .get('/api/events')
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].name).toBe('Music Festival');
    });

    test('should search events by name', async () => {
        await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(eventData);

        const response = await request(app)
            .get('/api/events/search?name=Music')
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);
    });

    test('should reject negative ticket prices', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                ...eventData,
                ticket_price: -100
            });

        expect(response.statusCode).toBe(400);
    });

});