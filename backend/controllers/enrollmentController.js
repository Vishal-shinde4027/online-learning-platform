const db = require('../config/db');

const logActivity = async (userId, action, description, ip) => {
    try {
        await db.query('INSERT INTO activity_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)',
            [userId, action, description, ip]);
    } catch (e) { }
};

// GET /api/enrollments
exports.getEnrollments = async (req, res) => {
    try {
        const { student_id, course_id } = req.query;
        let query = `
      SELECT e.*, u.name as student_name, u.email as student_email,
      c.title as course_title, c.thumbnail
      FROM enrollments e
      LEFT JOIN users u ON e.student_id = u.id
      LEFT JOIN courses c ON e.course_id = c.id
      WHERE 1=1
    `;
        const params = [];
        if (student_id) { query += ' AND e.student_id = ?'; params.push(student_id); }
        if (course_id) { query += ' AND e.course_id = ?'; params.push(course_id); }
        query += ' ORDER BY e.enrolled_at DESC';
        const [enrollments] = await db.query(query, params);
        res.json({ success: true, data: enrollments });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/enrollments
exports.enroll = async (req, res) => {
    try {
        const { student_id, course_id } = req.body;
        const sid = student_id || req.user.id;
        const [existing] = await db.query('SELECT id FROM enrollments WHERE student_id=? AND course_id=?', [sid, course_id]);
        if (existing.length) return res.status(400).json({ success: false, message: 'Already enrolled' });
        const [result] = await db.query('INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)', [sid, course_id]);
        await logActivity(sid, 'ENROLL', `Enrolled in course ID: ${course_id}`, req.ip);
        // Notify student
        const [course] = await db.query('SELECT title FROM courses WHERE id = ?', [course_id]);
        if (course.length) {
            await db.query('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
                [sid, 'Enrollment Confirmed', `You have been enrolled in "${course[0].title}"`, 'enrollment']);
        }
        res.status(201).json({ success: true, message: 'Enrolled successfully', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// DELETE /api/enrollments/:id
exports.removeEnrollment = async (req, res) => {
    try {
        await db.query('DELETE FROM enrollments WHERE id = ?', [req.params.id]);
        await logActivity(req.user.id, 'UNENROLL', `Removed enrollment ID: ${req.params.id}`, req.ip);
        res.json({ success: true, message: 'Enrollment removed' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/enrollments/:id/progress
exports.updateProgress = async (req, res) => {
    try {
        const { progress } = req.body;
        const status = progress >= 100 ? 'completed' : 'active';
        const completedAt = progress >= 100 ? new Date() : null;
        await db.query('UPDATE enrollments SET progress=?, status=?, completed_at=? WHERE id=?',
            [progress, status, completedAt, req.params.id]);
        res.json({ success: true, message: 'Progress updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
