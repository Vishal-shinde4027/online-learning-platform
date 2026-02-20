const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function forceUpdateAdmin() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const hashedPassword = await bcrypt.hash('admin', 12);
        const newEmail = 'admin@gmail.com';
        const targetId = 4; // Explicitly targeting the admin user we saw

        console.log(`Updating User ID ${targetId} to email: ${newEmail}`);

        const [result] = await connection.execute(
            'UPDATE users SET email = ?, password = ? WHERE id = ?',
            [newEmail, hashedPassword, targetId]
        );

        console.log('Update result:', result);

        // Verify
        const [rows] = await connection.execute('SELECT id, email, role FROM users WHERE id = ?', [targetId]);
        console.log('Verified User:', rows[0]);

        await connection.end();
    } catch (err) {
        console.error('Error force updating admin:', err);
    }
}
forceUpdateAdmin();
