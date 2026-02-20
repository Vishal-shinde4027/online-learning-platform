const db = require('../config/db');

const logActivity = async (userId, action, description, ip) => {
    try {
        await db.query('INSERT INTO activity_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)',
            [userId, action, description, ip]);
    } catch (e) { }
};

// GET /api/lessons?module_id=
exports.getLessons = async (req, res) => {
    try {
        const { module_id } = req.query;
        let query = 'SELECT * FROM lessons WHERE 1=1';
        const params = [];
        if (module_id) { query += ' AND module_id = ?'; params.push(module_id); }
        query += ' ORDER BY order_index ASC';
        const [lessons] = await db.query(query, params);
        res.json({ success: true, data: lessons });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/lessons/:id
exports.getLesson = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM lessons WHERE id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ success: false, message: 'Lesson not found' });
        res.json({ success: true, data: rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/lessons
exports.createLesson = async (req, res) => {
    try {
        const { module_id, title, description, duration, order_index } = req.body;
        const video_url = req.files?.video ? `/uploads/videos/${req.files.video[0].filename}` : null;
        const subtitle_url = req.files?.subtitle ? `/uploads/subtitles/${req.files.subtitle[0].filename}` : null;
        const resource_url = req.files?.resource ? `/uploads/resources/${req.files.resource[0].filename}` : null;
        const [result] = await db.query(
            'INSERT INTO lessons (module_id, title, description, video_url, subtitle_url, resource_url, duration, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [module_id, title, description, video_url, subtitle_url, resource_url, duration || 0, order_index || 0]
        );
        await logActivity(req.user.id, 'CREATE_LESSON', `Created lesson '${title}'`, req.ip);
        res.status(201).json({ success: true, message: 'Lesson created', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/lessons/:id
exports.updateLesson = async (req, res) => {
    try {
        const { title, description, duration, order_index } = req.body;
        const video_url = req.files?.video ? `/uploads/videos/${req.files.video[0].filename}` : undefined;
        const subtitle_url = req.files?.subtitle ? `/uploads/subtitles/${req.files.subtitle[0].filename}` : undefined;
        const resource_url = req.files?.resource ? `/uploads/resources/${req.files.resource[0].filename}` : undefined;
        let query = 'UPDATE lessons SET title=?, description=?, duration=?, order_index=?';
        const params = [title, description, duration, order_index];
        if (video_url) { query += ', video_url=?'; params.push(video_url); }
        if (subtitle_url) { query += ', subtitle_url=?'; params.push(subtitle_url); }
        if (resource_url) { query += ', resource_url=?'; params.push(resource_url); }
        query += ' WHERE id=?';
        params.push(req.params.id);
        await db.query(query, params);
        await logActivity(req.user.id, 'UPDATE_LESSON', `Updated lesson ID: ${req.params.id}`, req.ip);
        res.json({ success: true, message: 'Lesson updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// DELETE /api/lessons/:id
exports.deleteLesson = async (req, res) => {
    try {
        await db.query('DELETE FROM lessons WHERE id = ?', [req.params.id]);
        await logActivity(req.user.id, 'DELETE_LESSON', `Deleted lesson ID: ${req.params.id}`, req.ip);
        res.json({ success: true, message: 'Lesson deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
