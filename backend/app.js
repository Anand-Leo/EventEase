const express = require('express');

const app = express();

app.use(express.json());

app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    return res.status(501).json({
        message: 'Registration not implemented yet'
    });
});

module.exports = app;