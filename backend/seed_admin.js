const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seedAdmin() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const hashedPassword = await bcrypt.hash('admin', 12);

        // Remove existing users with email strictly 'admin@gmail.com' to prevent duplicates/errors
        await connection.execute('DELETE FROM users WHERE email = ?', ['admin@gmail.com']);

        // Insert new admin
        await connection.execute(
            'INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
            ['System Administrator', 'admin@gmail.com', hashedPassword, 'admin', 'active']
        );

        console.log('Admin seeded successfully: admin@gmail.com / admin');
        await connection.end();
    } catch (err) {
        console.error('Error seeding admin:', err);
    }
}
seedAdmin();
