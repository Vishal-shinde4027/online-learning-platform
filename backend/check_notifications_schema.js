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

        const [rows] = await connection.query('DESCRIBE notifications');
        console.log('Notifications Table Schema:');
        console.table(rows);

        const [createTable] = await connection.query('SHOW CREATE TABLE notifications');
        console.log('\nCreate Table Statement:');
        console.log(createTable[0]['Create Table']);

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

checkSchema();
