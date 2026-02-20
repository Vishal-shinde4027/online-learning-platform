const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const users = [
    { name: 'Alice Johnson', email: 'alice@test.com', role: 'student' },
    { name: 'Bob Smith', email: 'bob@test.com', role: 'student' },
    { name: 'Charlie Brown', email: 'charlie@test.com', role: 'student' },
    { name: 'Diana Prince', email: 'diana@test.com', role: 'student' },
    { name: 'Evan Wright', email: 'evan@test.com', role: 'student' }
];

const courses = [
    { title: 'Complete Web Development Bootcamp', category: 'Development', level: 'Beginner', price: 0, description: 'Learn to code from scratch.' },
    { title: 'Advanced React Patterns', category: 'Development', level: 'Advanced', price: 0, description: 'Master React.js.' },
    { title: 'UI/UX Design Masterclass', category: 'Design', level: 'Intermediate', price: 0, description: 'Design beautiful interfaces.' },
    { title: 'Data Science with Python', category: 'Data Science', level: 'Beginner', price: 0, description: 'Analyze data like a pro.' }
];

async function seed() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('🌱 Seeding database...');

        // 1. Users
        const studentIds = [];
        const password = await bcrypt.hash('password123', 10);

        for (const u of users) {
            // Check if exists
            const [exists] = await connection.execute('SELECT id FROM users WHERE email = ?', [u.email]);
            if (exists.length) {
                studentIds.push(exists[0].id);
                continue;
            }

            // Random past date for registration graph
            const daysAgo = Math.floor(Math.random() * 180);
            const regDate = new Date();
            regDate.setDate(regDate.getDate() - daysAgo);

            const [res] = await connection.execute(
                'INSERT INTO users (name, email, password, role, status, registration_date) VALUES (?, ?, ?, ?, ?, ?)',
                [u.name, u.email, password, u.role, 'active', regDate]
            );
            studentIds.push(res.insertId);
        }
        console.log(`✅ Users seeded (${studentIds.length})`);

        // 2. Courses
        const courseIds = [];
        // Get Admin ID
        const [admins] = await connection.execute('SELECT id FROM users WHERE role = "admin" LIMIT 1');
        if (!admins.length) throw new Error('No admin found. Run seed_admin.js first.');
        const adminId = admins[0].id;

        for (const c of courses) {
            const [exists] = await connection.execute('SELECT id FROM courses WHERE title = ?', [c.title]);
            if (exists.length) {
                courseIds.push(exists[0].id);
                continue;
            }

            const [res] = await connection.execute(
                'INSERT INTO courses (title, description, admin_id, category, level, price, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [c.title, c.description, adminId, c.category, c.level, c.price, 'published']
            );
            courseIds.push(res.insertId);
        }
        console.log(`✅ Courses seeded (${courseIds.length})`);

        // 3. Enrollments & Activity
        for (const studentId of studentIds) {
            // Enroll in 1-3 random courses
            const numCourses = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < numCourses; i++) {
                const courseId = courseIds[Math.floor(Math.random() * courseIds.length)];

                // Check enrollment
                const [enrolled] = await connection.execute('SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?', [studentId, courseId]);
                if (enrolled.length) continue;

                const progress = Math.floor(Math.random() * 100);
                const status = progress === 100 ? 'completed' : 'active';

                await connection.execute(
                    'INSERT INTO enrollments (student_id, course_id, progress, status, enrolled_at) VALUES (?, ?, ?, ?, NOW())',
                    [studentId, courseId, progress, status]
                );

                // Add log
                await connection.execute(
                    'INSERT INTO activity_logs (user_id, action, description, created_at) VALUES (?, ?, ?, NOW())',
                    [studentId, 'ENROLL_COURSE', `Enrolled in course ID ${courseId}`]
                );
            }
        }
        console.log('✅ Enrollments & Activity seeded');

        await connection.end();
        console.log('🚀 DB Seeding Complete!');
        process.exit(0);
    } catch (err) {
        console.error('Error seeding:', err);
        process.exit(1);
    }
}

seed();
