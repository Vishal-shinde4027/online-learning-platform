const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function updateAdmin() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const hashedPassword = await bcrypt.hash('admin', 12);
        const newEmail = 'admin@gmail.com';

        // Update the admin user (assuming the one we just seeded or by role)
        // We will look for role 'admin'
        const [rows] = await connection.execute('SELECT id FROM users WHERE role = ? LIMIT 1', ['admin']);

        if (rows.length > 0) {
            await connection.execute(
                'UPDATE users SET email = ?, password = ? WHERE id = ?',
                [newEmail, hashedPassword, rows[0].id]
            );
            console.log(`Admin credentials updated successfully for user ID ${rows[0].id}`);
            console.log(`New Email: ${newEmail}`);
            console.log(`New Password: admin`);
        } else {
            // If no admin exists, insert one
            console.log('No admin found, creating one...');
            await connection.execute(
                'INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
                ['System Administrator', newEmail, hashedPassword, 'admin', 'active']
            );
            console.log('Admin created successfully.');
        }

        await connection.end();
    } catch (err) {
        console.error('Error updating admin:', err);
    }
}
updateAdmin();
