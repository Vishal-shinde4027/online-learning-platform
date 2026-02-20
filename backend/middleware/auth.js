const jwt = require('jsonwebtoken');
const db = require('../config/db');

const auth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const [rows] = await db.query('SELECT id, name, email, role, status FROM users WHERE id = ?', [decoded.id]);
        if (!rows.length) return res.status(401).json({ success: false, message: 'User not found' });
        if (rows[0].status === 'suspended') return res.status(403).json({ success: false, message: 'Account suspended' });
        req.user = rows[0];
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
};

module.exports = auth;
