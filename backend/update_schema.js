const mysql = require('mysql2/promise');
require('dotenv').config();

async function updateSchema() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Checking users table schema...');

        // Check if column exists
        const [columns] = await connection.execute("SHOW COLUMNS FROM users LIKE 'registration_date'");

        if (columns.length === 0) {
            console.log('Adding registration_date column...');
            await connection.execute("ALTER TABLE users ADD COLUMN registration_date DATETIME DEFAULT CURRENT_TIMESTAMP");
            console.log('Column added successfully.');
        } else {
            console.log('Column registration_date already exists.');
        }

        await connection.end();
    } catch (err) {
        console.error('Error updating schema:', err);
    }
}

updateSchema();
