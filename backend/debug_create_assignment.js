const mysql = require('mysql2/promise');
require('dotenv').config();

async function testCreateAssignment() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const courseId = 1; // Assuming course ID 1 exists
        const title = 'Test Assignment';
        const description = 'Test Description';
        const dueDate = '2025-12-31';
        const maxScore = 100;

        console.log('Attempting to create assignment...');
        const [result] = await connection.execute(
            'INSERT INTO assignments (course_id, title, description, due_date, max_score) VALUES (?, ?, ?, ?, ?)',
            [courseId, title, description, dueDate, maxScore]
        );
        console.log('Assignment created successfully via script. ID:', result.insertId);

        await connection.end();
    } catch (err) {
        console.error('Error creating assignment via script:', err);
    }
}

testCreateAssignment();
