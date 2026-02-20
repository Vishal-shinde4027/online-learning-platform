const db = require('../config/db');

const logActivity = async (userId, action, description, ip) => {
    try {
        await db.query('INSERT INTO activity_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)',
            [userId, action, description, ip]);
    } catch (e) { }
};

// GET /api/modules?course_id=
exports.getModules = async (req, res) => {
    try {
        const { course_id } = req.query;
        let query = `SELECT m.*, COUNT(l.id) as lesson_count FROM modules m LEFT JOIN lessons l ON m.id = l.module_id WHERE 1=1`;
        const params = [];
        if (course_id) { query += ' AND m.course_id = ?'; params.push(course_id); }
        query += ' GROUP BY m.id ORDER BY m.order_index ASC';
        const [modules] = await db.query(query, params);
        res.json({ success: true, data: modules });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/modules
exports.createModule = async (req, res) => {
    try {
        const { course_id, title, description, order_index } = req.body;
        const [result] = await db.query(
            'INSERT INTO modules (course_id, title, description, order_index) VALUES (?, ?, ?, ?)',
            [course_id, title, description, order_index || 0]
        );
        await logActivity(req.user.id, 'CREATE_MODULE', `Created module '${title}' in course ${course_id}`, req.ip);
        res.status(201).json({ success: true, message: 'Module created', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/modules/:id
exports.updateModule = async (req, res) => {
    try {
        const { title, description, order_index } = req.body;
        await db.query('UPDATE modules SET title=?, description=?, order_index=? WHERE id=?',
            [title, description, order_index, req.params.id]);
        await logActivity(req.user.id, 'UPDATE_MODULE', `Updated module ID: ${req.params.id}`, req.ip);
        res.json({ success: true, message: 'Module updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// DELETE /api/modules/:id
exports.deleteModule = async (req, res) => {
    try {
        await db.query('DELETE FROM modules WHERE id = ?', [req.params.id]);
        await logActivity(req.user.id, 'DELETE_MODULE', `Deleted module ID: ${req.params.id}`, req.ip);
        res.json({ success: true, message: 'Module deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/modules/reorder
exports.reorderModules = async (req, res) => {
    try {
        const { modules } = req.body; // [{id, order_index}]
        for (const m of modules) {
            await db.query('UPDATE modules SET order_index = ? WHERE id = ?', [m.order_index, m.id]);
        }
        await logActivity(req.user.id, 'REORDER_MODULES', 'Reordered modules', req.ip);
        res.json({ success: true, message: 'Modules reordered' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
