const db = require('../config/db');

const logActivity = async (userId, action, description, ip) => {
    try {
        await db.query('INSERT INTO activity_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)',
            [userId, action, description, ip]);
    } catch (e) { }
};

// GET /api/assignments?course_id=
exports.getAssignments = async (req, res) => {
    try {
        const { course_id } = req.query;
        let query = `SELECT a.*, c.title as course_title, COUNT(s.id) as submission_count
      FROM assignments a LEFT JOIN courses c ON a.course_id = c.id
      LEFT JOIN submissions s ON a.id = s.assignment_id WHERE 1=1`;
        const params = [];
        if (course_id) { query += ' AND a.course_id = ?'; params.push(course_id); }
        query += ' GROUP BY a.id ORDER BY a.created_at DESC';
        const [assignments] = await db.query(query, params);
        res.json({ success: true, data: assignments });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/assignments/:id
exports.getAssignment = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT a.*, c.title as course_title FROM assignments a LEFT JOIN courses c ON a.course_id = c.id WHERE a.id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ success: false, message: 'Assignment not found' });
        res.json({ success: true, data: rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/assignments
exports.createAssignment = async (req, res) => {
    try {
        const { course_id, title, description, due_date, max_score } = req.body;
        console.log('Received Create Assignment Body:', req.body); // Terminal log

        const [result] = await db.query(
            'INSERT INTO assignments (course_id, title, description, due_date, max_score) VALUES (?, ?, ?, ?, ?)',
            [course_id, title, description, due_date || null, max_score || 100]
        );
        await logActivity(req.user.id, 'CREATE_ASSIGNMENT', `Created assignment '${title}'`, req.ip);
        res.status(201).json({ success: true, message: 'Assignment created', id: result.insertId });
    } catch (err) {
        const fs = require('fs');
        fs.writeFileSync('error_log.txt', `Create Assignment Error: ${err.message}\nStack: ${err.stack}\nBody: ${JSON.stringify(req.body)}\n`);
        console.error('Create Assignment Error:', err);
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/assignments/:id
exports.updateAssignment = async (req, res) => {
    try {
        const { title, description, due_date, max_score } = req.body;
        await db.query('UPDATE assignments SET title=?, description=?, due_date=?, max_score=? WHERE id=?',
            [title, description, due_date, max_score, req.params.id]);
        await logActivity(req.user.id, 'UPDATE_ASSIGNMENT', `Updated assignment ID: ${req.params.id}`, req.ip);
        res.json({ success: true, message: 'Assignment updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// DELETE /api/assignments/:id
exports.deleteAssignment = async (req, res) => {
    try {
        await db.query('DELETE FROM assignments WHERE id = ?', [req.params.id]);
        await logActivity(req.user.id, 'DELETE_ASSIGNMENT', `Deleted assignment ID: ${req.params.id}`, req.ip);
        res.json({ success: true, message: 'Assignment deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/assignments/:id/submit
exports.submitAssignment = async (req, res) => {
    try {
        const { content } = req.body; // URL or text content
        // Check if already submitted
        const [existing] = await db.query('SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?', [req.params.id, req.user.id]);
        if (existing.length) {
            await db.query('UPDATE submissions SET content = ?, submitted_at = NOW(), status = "submitted" WHERE id = ?', [content, existing[0].id]);
            await logActivity(req.user.id, 'UPDATE_SUBMISSION', `Updated submission for assignment ${req.params.id}`, req.ip);
            return res.json({ success: true, message: 'Submission updated' });
        }

        await db.query(
            'INSERT INTO submissions (assignment_id, student_id, content, status) VALUES (?, ?, ?, ?)',
            [req.params.id, req.user.id, content, 'submitted']
        );
        await logActivity(req.user.id, 'SUBMIT_ASSIGNMENT', `Submitted assignment ${req.params.id}`, req.ip);
        res.status(201).json({ success: true, message: 'Assignment submitted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/assignments/:id/submissions
exports.getSubmissions = async (req, res) => {
    try {
        const [submissions] = await db.query(`
      SELECT s.*, u.name as student_name, u.email as student_email
      FROM submissions s LEFT JOIN users u ON s.student_id = u.id
      WHERE s.assignment_id = ? ORDER BY s.submitted_at DESC
    `, [req.params.id]);
        res.json({ success: true, data: submissions });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/assignments/submissions/:id/grade
exports.gradeSubmission = async (req, res) => {
    try {
        const { score, feedback } = req.body;
        await db.query(
            'UPDATE submissions SET score=?, feedback=?, status="graded", graded_at=NOW() WHERE id=?',
            [score, feedback, req.params.id]
        );

        // Get student info for notification
        const [sub] = await db.query(`
            SELECT s.student_id, a.title, s.assignment_id
            FROM submissions s
            JOIN assignments a ON s.assignment_id = a.id
            WHERE s.id = ?
        `, [req.params.id]);

        if (sub.length) {
            const studentId = sub[0].student_id;
            const assignmentTitle = sub[0].title;
            const message = `Your submission for "${assignmentTitle}" has been graded. Score: ${score}`;

            await db.query(
                'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
                [studentId, 'Assignment Graded', message, 'grade']
            );
        }
        await logActivity(req.user.id, 'GRADE_SUBMISSION', `Graded submission ID: ${req.params.id}`, req.ip);
        res.json({ success: true, message: 'Submission graded' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
