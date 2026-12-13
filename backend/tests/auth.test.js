const request = require('supertest');
const app = require('../app');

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
            .send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'Test@12345'
            });

        expect(response.statusCode).toBe(201);
    });

    test('should reject registration with an invalid email', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'invalid-email',
                password: 'Test@12345'
            });

        expect(response.statusCode).toBe(400);
    });

});