const db = require('../config/db');

// GET /api/settings
exports.getSettings = async (req, res) => {
    try {
        const [settings] = await db.query('SELECT * FROM settings ORDER BY setting_group, setting_key');
        const grouped = {};
        settings.forEach(s => {
            if (!grouped[s.setting_group]) grouped[s.setting_group] = {};
            grouped[s.setting_group][s.setting_key] = s.setting_value;
        });
        res.json({ success: true, data: grouped, raw: settings });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /api/settings
exports.updateSettings = async (req, res) => {
    try {
        const { settings } = req.body; // [{key, value, group}]
        for (const s of settings) {
            await db.query(
                'INSERT INTO settings (setting_key, setting_value, setting_group) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
                [s.key, s.value, s.group || 'general']
            );
        }
        res.json({ success: true, message: 'Settings updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
