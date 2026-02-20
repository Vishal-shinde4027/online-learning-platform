const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkSchema() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const [rows] = await connection.execute(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'courses'
        `, [process.env.DB_NAME]);

        console.log('Columns in courses table:');
        rows.forEach(row => console.log(row.COLUMN_NAME));

        await connection.end();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkSchema();
