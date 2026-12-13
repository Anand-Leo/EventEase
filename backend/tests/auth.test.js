const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

process.env.JWT_SECRET = 'eventease-test-secret-only';

const app = require('../app');

const testUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Test@12345'
};

beforeEach(() => {
    db.prepare('DELETE FROM bookings').run();
    db.prepare('DELETE FROM users').run();
});

afterAll(() => {
    db.close();
});

describe('Authentication API', () => {

    test('should reject registration without required fields', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({});

        expect(response.statusCode).toBe(400);
    });

    test('should register a new user successfully', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        expect(response.statusCode).toBe(201);
    });

    test('should reject registration with an invalid email', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                ...testUser,
                email: 'invalid-email'
            });

        expect(response.statusCode).toBe(400);
    });

    test('should reject duplicate email registration', async () => {
        await request(app)
            .post('/api/auth/register')
            .send(testUser);

        const response = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        expect(response.statusCode).toBe(409);
    });

    test('should store a hashed password', async () => {
        await request(app)
            .post('/api/auth/register')
            .send(testUser);

        const user = db.prepare(
            'SELECT * FROM users WHERE email = ?'
        ).get(testUser.email);

        expect(user.password).not.toBe(testUser.password);

        expect(
            await bcrypt.compare(testUser.password, user.password)
        ).toBe(true);
    });

    test('should login successfully and return a valid JWT token', async () => {
        await request(app)
            .post('/api/auth/register')
            .send(testUser);

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.token).toBeDefined();

        const payload = jwt.verify(
            response.body.token,
            process.env.JWT_SECRET
        );

        expect(payload.id).toBeDefined();
        expect(payload.role).toBe('user');
    });

    test('should reject login with incorrect password', async () => {
        await request(app)
            .post('/api/auth/register')
            .send(testUser);

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: 'WrongPassword'
            });

        expect(response.statusCode).toBe(401);
    });

    test('should reject login without required fields', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({});

        expect(response.statusCode).toBe(400);
    });

});