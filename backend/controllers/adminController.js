const db = require('../config/db');
const bcrypt = require('bcryptjs');

const logActivity = async (userId, action, description, ip) => {
    try {
        await db.query('INSERT INTO activity_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)',
            [userId, action, description, ip]);
    } catch (e) { }
};

// GET /api/admin/dashboard
exports.getDashboard = async (req, res) => {
    try {
        const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) as totalUsers FROM users WHERE role != "admin"');
        const [[{ totalCourses }]] = await db.query('SELECT COUNT(*) as totalCourses FROM courses');
        const [[{ totalEnrollments }]] = await db.query('SELECT COUNT(*) as totalEnrollments FROM enrollments');
        const [[{ totalStudents }]] = await db.query('SELECT COUNT(*) as totalStudents FROM users WHERE role = "student"');
        const [[{ completionRate }]] = await db.query(
            'SELECT ROUND(COUNT(CASE WHEN status="completed" THEN 1 END) * 100.0 / NULLIF(COUNT(*),0), 1) as completionRate FROM enrollments'
        );

        // User growth last 6 months (Registration Graph)
        const [userGrowth] = await db.query(`
      SELECT DATE_FORMAT(registration_date, '%Y-%m') as month, COUNT(*) as count
      FROM users WHERE registration_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY month ORDER BY month
    `);

        // Course enrollments per course (Course Performance Graph)
        const [coursePerformance] = await db.query(`
      SELECT c.title, COUNT(e.id) as enrollments
      FROM courses c LEFT JOIN enrollments e ON c.id = e.course_id
      GROUP BY c.id, c.title ORDER BY enrollments DESC LIMIT 5
    `);

        // Recent activity (Activity Logs)
        const [recentActivity] = await db.query(`
      SELECT al.*, u.name as user_name, u.role as user_role
      FROM activity_logs al LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC LIMIT 10
    `);

        res.json({
            success: true,
            data: {
                stats: { totalUsers, totalCourses, totalEnrollments, totalStudents, completionRate: completionRate || 0 },
                userGrowth,
                coursePerformance,
                recentActivity
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/admin/users
exports.getUsers = async (req, res) => {
    try {
        const { role, status, search, page = 1, limit = 20 } = req.query;
        let query = 'SELECT id, name, email, role, status, avatar, last_login, registration_date, created_at FROM users WHERE 1=1';
        const params = [];
        if (role) { query += ' AND role = ?'; params.push(role); }
        if (status) { query += ' AND status = ?'; params.push(status); }
        if (search) { query += ' AND (name LIKE ? OR email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
        const offset = (page - 1) * limit;
        query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), parseInt(offset));
        const [users] = await db.query(query, params);
        const [[{ total }]] = await db.query('SELECT COUNT(*) as total FROM users WHERE 1=1');
        res.json({ success: true, data: users, total, page: parseInt(page), limit: parseInt(limit) });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/admin/users
exports.createUser = async (req, res) => {
    try {
        const { name, email, password, role, status } = req.body;
        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length) return res.status(400).json({ success: false, message: 'Email already exists' });
        const hashed = await bcrypt.hash(password || 'Password123!', 12);
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashed, role || 'student', status || 'active']
        );
        await logActivity(req.user.id, 'CREATE_USER', `Admin created user: ${email}`, req.ip);
        res.status(201).json({ success: true, message: 'User created', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/admin/users/:id
exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, role, status, bio } = req.body;
        await db.query(
            'UPDATE users SET name=?, email=?, role=?, status=?, bio=? WHERE id=?',
            [name, email, role, status, bio, id]
        );
        await logActivity(req.user.id, 'UPDATE_USER', `Admin updated user ID: ${id}`, req.ip);
        res.json({ success: true, message: 'User updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (parseInt(id) === req.user.id) return res.status(400).json({ success: false, message: 'Cannot delete yourself' });
        await db.query('DELETE FROM users WHERE id = ?', [id]);
        await logActivity(req.user.id, 'DELETE_USER', `Admin deleted user ID: ${id}`, req.ip);
        res.json({ success: true, message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/admin/users/:id/status
exports.updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        await db.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
        await logActivity(req.user.id, 'UPDATE_STATUS', `Admin set user ${id} status to ${status}`, req.ip);
        res.json({ success: true, message: `User ${status}` });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/admin/users/:id/reset-password
exports.resetPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { newPassword } = req.body;
        const hashed = await bcrypt.hash(newPassword || 'Password123!', 12);
        await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, id]);
        await logActivity(req.user.id, 'RESET_PASSWORD', `Admin reset password for user ID: ${id}`, req.ip);
        res.json({ success: true, message: 'Password reset successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/admin/users/:id/activity
exports.getUserActivity = async (req, res) => {
    try {
        const { id } = req.params;
        const [logs] = await db.query(
            'SELECT * FROM activity_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
            [id]
        );
        res.json({ success: true, data: logs });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
