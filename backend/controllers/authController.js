const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

const logActivity = async (userId, action, description, ip) => {
    try {
        await db.query(
            'INSERT INTO activity_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)',
            [userId, action, description, ip]
        );
    } catch (e) { }
};



// POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const { email, password, role } = req.body;
        if (!email || !password || !role) return res.status(400).json({ success: false, message: 'Email, password and role required' });

        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (!rows.length) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        const user = rows[0];
        if (user.role !== role) return res.status(401).json({ success: false, message: `Access denied. Not an ${role}.` });
        if (user.status === 'suspended') return res.status(403).json({ success: false, message: 'Account suspended' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);
        await logActivity(user.id, 'LOGIN', 'User logged in', req.ip);

        const token = generateToken(user);
        const { password: _, ...userWithoutPass } = user;
        res.json({ success: true, token, user: userWithoutPass });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, name, email, role, status, avatar, bio, last_login, created_at FROM users WHERE id = ?',
            [req.user.id]
        );
        res.json({ success: true, user: rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
    try {
        const { name, bio } = req.body;
        const avatar = req.file ? `/uploads/avatars/${req.file.filename}` : null;

        let query = 'UPDATE users SET name = ?, bio = ?';
        const params = [name, bio];

        if (avatar) {
            query += ', avatar = ?';
            params.push(avatar);
        }

        query += ' WHERE id = ?';
        params.push(req.user.id);

        await db.query(query, params);

        const [updatedUser] = await db.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
        const { password, ...user } = updatedUser[0];

        res.json({ success: true, message: 'Profile updated', user });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/auth/change-password
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
        const match = await bcrypt.compare(currentPassword, rows[0].password);
        if (!match) return res.status(400).json({ success: false, message: 'Current password incorrect' });
        const hashed = await bcrypt.hash(newPassword, 12);
        await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
        res.json({ success: true, message: 'Password changed successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
