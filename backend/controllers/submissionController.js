const db = require('../config/db');

// GET /api/submissions?assignment_id=&student_id=
exports.getSubmissions = async (req, res) => {
    try {
        const { assignment_id, student_id } = req.query;
        let query = `SELECT s.*, u.name as student_name, a.title as assignment_title, a.max_score
      FROM submissions s LEFT JOIN users u ON s.student_id = u.id
      LEFT JOIN assignments a ON s.assignment_id = a.id WHERE 1=1`;
        const params = [];
        if (assignment_id) { query += ' AND s.assignment_id = ?'; params.push(assignment_id); }
        if (student_id) { query += ' AND s.student_id = ?'; params.push(student_id); }
        query += ' ORDER BY s.submitted_at DESC';
        const [submissions] = await db.query(query, params);
        res.json({ success: true, data: submissions });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/submissions
exports.submitAssignment = async (req, res) => {
    try {
        const { assignment_id, content } = req.body;
        const student_id = req.user.id;
        const file_url = req.file ? `/uploads/submissions/${req.file.filename}` : null;
        const [existing] = await db.query('SELECT id FROM submissions WHERE assignment_id=? AND student_id=?', [assignment_id, student_id]);
        if (existing.length) {
            await db.query('UPDATE submissions SET content=?, file_url=?, status="submitted", submitted_at=NOW() WHERE assignment_id=? AND student_id=?',
                [content, file_url, assignment_id, student_id]);
            return res.json({ success: true, message: 'Submission updated' });
        }
        const [result] = await db.query(
            'INSERT INTO submissions (assignment_id, student_id, content, file_url) VALUES (?, ?, ?, ?)',
            [assignment_id, student_id, content, file_url]
        );
        await db.query('INSERT INTO activity_logs (user_id, action, description) VALUES (?, ?, ?)',
            [student_id, 'SUBMIT_ASSIGNMENT', `Submitted assignment ID: ${assignment_id}`]);
        res.status(201).json({ success: true, message: 'Assignment submitted', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/submissions/:id
exports.getSubmission = async (req, res) => {
    try {
        const [rows] = await db.query(`SELECT s.*, u.name as student_name, a.title as assignment_title, a.max_score
      FROM submissions s LEFT JOIN users u ON s.student_id = u.id
      LEFT JOIN assignments a ON s.assignment_id = a.id WHERE s.id = ?`, [req.params.id]);
        if (!rows.length) return res.status(404).json({ success: false, message: 'Submission not found' });
        res.json({ success: true, data: rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
