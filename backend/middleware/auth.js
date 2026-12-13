const jwt = require('jsonwebtoken');
const db = require('../database/db');

// Verify authentication token
const authenticate = (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Authentication token required'
        });
    }

    const token = authorization.split(' ')[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        const user = db.prepare(`
            SELECT id, name, email, role
            FROM users WHERE id = ?
        `).get(decoded.id);

        if (!user) {
            return res.status(401).json({
                message: 'User not found'
            });
        }

        req.user = user;
        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
};

// Restrict access to administrators
const requireAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({
            message: 'Admin access required'
        });
    }

    next();
};

module.exports = { authenticate, requireAdmin };