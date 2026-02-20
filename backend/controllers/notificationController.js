const db = require('../config/db');

// GET /api/notifications
exports.getNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        const [notifications] = await db.query(
            'SELECT * FROM notifications WHERE (user_id = ? OR is_global = 1) ORDER BY created_at DESC LIMIT 50',
            [userId]
        );
        const [[{ unread }]] = await db.query(
            'SELECT COUNT(*) as unread FROM notifications WHERE (user_id = ? OR is_global = 1) AND is_read = 0',
            [userId]
        );
        res.json({ success: true, data: notifications, unread });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/notifications (admin only)
exports.createNotification = async (req, res) => {
    try {
        const { user_id, title, message, type, is_global } = req.body;
        const [result] = await db.query(
            'INSERT INTO notifications (user_id, title, message, type, is_global) VALUES (?, ?, ?, ?, ?)',
            [user_id || null, title, message, type || 'announcement', is_global ? 1 : 0]
        );
        res.status(201).json({ success: true, message: 'Notification sent', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/notifications/:id/read
exports.markRead = async (req, res) => {
    try {
        await db.query('UPDATE notifications SET is_read = 1 WHERE id = ? AND (user_id = ? OR is_global = 1)',
            [req.params.id, req.user.id]);
        res.json({ success: true, message: 'Marked as read' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/notifications/read-all
exports.markAllRead = async (req, res) => {
    try {
        await db.query('UPDATE notifications SET is_read = 1 WHERE user_id = ? OR is_global = 1', [req.user.id]);
        res.json({ success: true, message: 'All marked as read' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// DELETE /api/notifications/:id (admin)
exports.deleteNotification = async (req, res) => {
    try {
        await db.query('DELETE FROM notifications WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Notification deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/notifications/all (admin - all notifications)
exports.getAllNotifications = async (req, res) => {
    try {
        const [notifications] = await db.query(
            'SELECT n.*, u.name as user_name FROM notifications n LEFT JOIN users u ON n.user_id = u.id ORDER BY n.created_at DESC'
        );
        res.json({ success: true, data: notifications });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
