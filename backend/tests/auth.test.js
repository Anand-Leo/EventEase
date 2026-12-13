const request = require('supertest');
const app = require('../app');

describe('Authentication API', () => {

    test('should reject registration without required fields', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({});

        expect(response.statusCode).toBe(400);
    });

});