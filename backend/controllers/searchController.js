const db = require('../config/db');

// GET /api/search?q=query
exports.globalSearch = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.length < 2) return res.json({ success: true, results: [] });

        const searchTerm = `%${q}%`;
        const results = [];

        // Search Users
        const [users] = await db.query(
            'SELECT id, name, email, role, avatar FROM users WHERE name LIKE ? OR email LIKE ? LIMIT 5',
            [searchTerm, searchTerm]
        );
        users.forEach(u => results.push({ type: 'user', ...u }));

        // Search Courses
        const [courses] = await db.query(
            'SELECT id, title, description, thumbnail FROM courses WHERE title LIKE ? OR description LIKE ? LIMIT 5',
            [searchTerm, searchTerm]
        );
        courses.forEach(c => results.push({ type: 'course', ...c }));

        // Search Modules
        const [modules] = await db.query(
            'SELECT id, title, course_id FROM modules WHERE title LIKE ? LIMIT 3',
            [searchTerm]
        );
        modules.forEach(m => results.push({ type: 'module', ...m }));

        res.json({ success: true, results });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
