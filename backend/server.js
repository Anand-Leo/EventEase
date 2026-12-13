require('dotenv').config();

const app = require('./app');

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing');
    process.exit(1);
}

const PORT = process.env.PORT || 8080;

const server = app.listen(PORT, '127.0.0.1', () => {
    console.log('====================================');
    console.log(' EventEase Backend Server');
    console.log(` Running on http://127.0.0.1:${PORT}`);
    console.log(' Database: SQLite');
    console.log('====================================');
});

server.on('error', (error) => {
    console.error('Server error:', error.message);
    process.exit(1);
});