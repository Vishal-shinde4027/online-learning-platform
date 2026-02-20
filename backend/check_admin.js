const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkUsers() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const [rows] = await connection.execute('SELECT id, name, email, role, status FROM users');
        console.log('Users in DB:');
        console.table(rows);

        // Check for admin specifically
        const admin = rows.find(u => u.role === 'admin');
        if (admin) {
            console.log('Admin found:', admin);
        } else {
            console.log('NO ADMIN USER FOUND!');
        }

        await connection.end();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkUsers();
