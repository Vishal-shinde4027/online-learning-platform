const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixSchema() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Renaming instructor_id to admin_id in courses table...');

        // Check if instructor_id exists first
        const [columns] = await connection.execute(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'courses' AND COLUMN_NAME = 'instructor_id'
        `, [process.env.DB_NAME]);

        if (columns.length > 0) {
            await connection.execute('ALTER TABLE courses CHANGE COLUMN instructor_id admin_id INT');
            console.log('✅ Column renamed successfully.');
        } else {
            console.log('ℹ️ Column instructor_id not found, checking if admin_id exists...');
            const [adminCol] = await connection.execute(`
                SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
                WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'courses' AND COLUMN_NAME = 'admin_id'
            `, [process.env.DB_NAME]);

            if (adminCol.length > 0) {
                console.log('✅ admin_id already exists.');
            } else {
                console.log('❌ Neither instructor_id nor admin_id found. Adding admin_id...');
                await connection.execute('ALTER TABLE courses ADD COLUMN admin_id INT');
                console.log('✅ admin_id added.');
            }
        }

        await connection.end();
    } catch (err) {
        console.error('Error:', err);
    }
}

fixSchema();
