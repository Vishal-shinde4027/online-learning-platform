const db = require('../config/db');

// GET /api/analytics/user-growth
exports.getUserGrowth = async (req, res) => {
    try {
        const [growth] = await db.query(`
            SELECT DATE_FORMAT(registration_date, '%Y-%m') as month, COUNT(*) as count
            FROM users 
            WHERE role = 'student' 
            AND registration_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
            GROUP BY month ORDER BY month
        `);
        res.json({ success: true, data: growth });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/analytics/course-performance
exports.getCoursePerformance = async (req, res) => {
    try {
        const [performance] = await db.query(`
            SELECT c.title, COUNT(e.id) as enrollments, 
            AVG(e.progress) as avg_progress
            FROM courses c 
            LEFT JOIN enrollments e ON c.id = e.course_id
            GROUP BY c.id, c.title 
            ORDER BY enrollments DESC 
            LIMIT 10
        `);
        res.json({ success: true, data: performance });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/analytics/engagement
exports.getEngagementMetrics = async (req, res) => {
    try {
        const [[{ activeUsers }]] = await db.query(`
            SELECT COUNT(DISTINCT user_id) as activeUsers 
            FROM activity_logs 
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        `);

        const [[{ totalSubmissions }]] = await db.query('SELECT COUNT(*) as totalSubmissions FROM submissions');

        const [[{ avgCompletion }]] = await db.query('SELECT AVG(progress) as avgCompletion FROM enrollments');

        res.json({
            success: true,
            data: {
                activeUsers,
                totalSubmissions,
                avgCompletion: Math.round(avgCompletion || 0)
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
