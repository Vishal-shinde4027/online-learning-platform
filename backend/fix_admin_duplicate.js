const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function fixAdminDuplicate() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const targetEmail = 'admin@gmail.com';
        const targetPassword = 'admin';
        const hashedPassword = await bcrypt.hash(targetPassword, 12);

        // Check if a user with this email already exists
        const [existing] = await connection.execute('SELECT * FROM users WHERE email = ?', [targetEmail]);

        if (existing.length > 0) {
            const user = existing[0];
            console.log(`Found existing user with email ${targetEmail}: ID ${user.id}, Role: ${user.role}`);

            // Update this user to be the admin
            await connection.execute(
                'UPDATE users SET password = ?, role = ?, name = ?, status = ? WHERE id = ?',
                [hashedPassword, 'admin', 'System Administrator', 'active', user.id]
            );
            console.log(`Successfully updated User ID ${user.id} to be the Admin.`);

            // Optional: If there was another admin (e.g. ID 4) that we were trying to update before, 
            // we might want to check if we should delete it or leave it. 
            // For now, having one working admin is sufficient.

        } else {
            console.log(`No user found with ${targetEmail}. Creating new admin...`);
            // We can try to update ID 4 if it exists, or insert new
            const [adminRow] = await connection.execute('SELECT * FROM users WHERE role = ? LIMIT 1', ['admin']);
            if (adminRow.length > 0) {
                await connection.execute(
                    'UPDATE users SET email = ?, password = ? WHERE id = ?',
                    [targetEmail, hashedPassword, adminRow[0].id]
                );
                console.log(`Updated existing admin ID ${adminRow[0].id} to ${targetEmail}`);
            } else {
                await connection.execute(
                    'INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
                    ['System Administrator', targetEmail, hashedPassword, 'admin', 'active']
                );
                console.log(`Created new admin user: ${targetEmail}`);
            }
        }

        // Verify final state
        const [final] = await connection.execute('SELECT id, email, role FROM users WHERE email = ?', [targetEmail]);
        console.log('Final Admin User:', final[0]);

        await connection.end();
    } catch (err) {
        console.error('Error fixing admin duplicate:', err);
    }
}
fixAdminDuplicate();
