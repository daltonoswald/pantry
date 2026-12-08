const { validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const opts = { expiresIn: '7d' };
const secret = process.env.TOKEN_KEY || TOKEN_KEY;

const generateToken = (user) => jwt.sign({ user: { id: user.id, username: user.username } }, secret, opts);

const verifyToken = (token) => jwt.verify(token, secret);

const optionalAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        try {
            const token = authHeader.split(' ')[1];
            const authorizedUser = verifyToken(token);
            req.user = authorizedUser.user; // Attach user to request
        } catch (error) {
            // Invalid token, continue without user
            req.user = null;
        }
    } else {
        req.user = null;
    }

    next();
};

const requiredAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authorization is required. Please log in.', error: 'Authorization required.' });
    }

    try {
        const decoded = verifyToken(authHeader.split(' ')[1]);
        req.user = decoded.user;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Your session has expired. Please log in again.', error: 'Invalid or expired token.' });
    }
};

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (errors.isEmpty()) return next();
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
};

module.exports = { generateToken, verifyToken, optionalAuth, requiredAuth, validate };
