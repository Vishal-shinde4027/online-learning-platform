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

        console.log('Modifying notifications table schema...');

        // Change 'type' column to VARCHAR(50) to allow any type string
        await connection.query("ALTER TABLE notifications MODIFY COLUMN type VARCHAR(50) DEFAULT 'info'");
        console.log('Successfully changed type column to VARCHAR(50)');

        process.exit(0);
    } catch (err) {
        console.error('Error updating schema:', err);
        process.exit(1);
    }
}

updateSchema();
