const db = require('../config/db');

const logActivity = async (userId, action, description, ip) => {
    try {
        await db.query('INSERT INTO activity_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)',
            [userId, action, description, ip]);
    } catch (e) { }
};

// GET /api/courses
exports.getCourses = async (req, res) => {
    try {
        const { status, category, level, search } = req.query;
        let query = `
      SELECT c.*, u.name as admin_name,
      (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) as enrollment_count,
      (SELECT COUNT(*) FROM modules m WHERE m.course_id = c.id) as module_count
      FROM courses c
      LEFT JOIN users u ON c.admin_id = u.id
      WHERE 1=1
    `;
        const params = [];
        if (status) { query += ' AND c.status = ?'; params.push(status); }
        if (category) { query += ' AND c.category = ?'; params.push(category); }
        if (level) { query += ' AND c.level = ?'; params.push(level); }
        if (search) { query += ' AND (c.title LIKE ? OR c.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
        query += ' ORDER BY c.created_at DESC';
        const [courses] = await db.query(query, params);
        res.json({ success: true, data: courses });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/courses/:id
exports.getCourse = async (req, res) => {
    try {
        const [rows] = await db.query(`
      SELECT c.*, u.name as admin_name,
      (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) as enrollment_count,
      (SELECT COUNT(*) FROM modules m WHERE m.course_id = c.id) as module_count
      FROM courses c
      LEFT JOIN users u ON c.admin_id = u.id
      WHERE c.id = ?
    `, [req.params.id]);
        if (!rows.length) return res.status(404).json({ success: false, message: 'Course not found' });
        res.json({ success: true, data: rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/courses
exports.createCourse = async (req, res) => {
    try {
        const { title, description, category, level, price } = req.body;
        const thumbnail = req.file ? `/uploads/thumbnails/${req.file.filename}` : null;
        const [result] = await db.query(
            'INSERT INTO courses (title, description, thumbnail, admin_id, category, level, price) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [title, description, thumbnail, req.user.id, category, level || 'beginner', price || 0]
        );
        await logActivity(req.user.id, 'CREATE_COURSE', `Created course: ${title}`, req.ip);
        res.status(201).json({ success: true, message: 'Course created', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/courses/:id
exports.updateCourse = async (req, res) => {
    try {
        const { title, description, status, category, level, price } = req.body;
        const thumbnail = req.file ? `/uploads/thumbnails/${req.file.filename}` : undefined;
        let query = 'UPDATE courses SET title=?, description=?, status=?, category=?, level=?, price=?';
        const params = [title, description, status, category, level, price];
        if (thumbnail) { query += ', thumbnail=?'; params.push(thumbnail); }
        query += ' WHERE id=?';
        params.push(req.params.id);
        await db.query(query, params);
        await logActivity(req.user.id, 'UPDATE_COURSE', `Updated course ID: ${req.params.id}`, req.ip);
        res.json({ success: true, message: 'Course updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// DELETE /api/courses/:id
exports.deleteCourse = async (req, res) => {
    try {
        await db.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
        await logActivity(req.user.id, 'DELETE_COURSE', `Deleted course ID: ${req.params.id}`, req.ip);
        res.json({ success: true, message: 'Course deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/courses/:id/publish
exports.togglePublish = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT status FROM courses WHERE id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ success: false, message: 'Course not found' });
        const newStatus = rows[0].status === 'published' ? 'draft' : 'published';
        await db.query('UPDATE courses SET status = ? WHERE id = ?', [newStatus, req.params.id]);
        await logActivity(req.user.id, 'PUBLISH_TOGGLE', `Course ${req.params.id} set to ${newStatus}`, req.ip);
        res.json({ success: true, message: `Course ${newStatus}`, status: newStatus });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
