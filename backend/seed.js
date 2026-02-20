const bcrypt = require('bcryptjs');
const db = require('./config/db');
require('dotenv').config();

const seed = async () => {
    try {
        console.log('🌱 Seeding database...');

        // Hash password
        const hash = await bcrypt.hash('Password123!', 12);

        // Insert admin
        await db.query(`INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE name=VALUES(name)`,
            ['Admin User', 'admin@learnhub.com', hash, 'admin', 'active']);

        // Get Admin ID
        const [[admin]] = await db.query('SELECT id FROM users WHERE email = ?', ['admin@learnhub.com']);

        // Insert students
        const students = [
            ['Alice Brown', 'alice@student.com'],
            ['Bob Wilson', 'bob@student.com'],
            ['Carol Davis', 'carol@student.com'],
            ['David Lee', 'david@student.com'],
            ['Emma Taylor', 'emma@student.com']
        ];
        for (const [name, email] of students) {
            await db.query(`INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE name=VALUES(name)`, [name, email, hash, 'student', 'active']);
        }

        const [studentRows] = await db.query("SELECT id FROM users WHERE role = 'student' LIMIT 5");

        // Insert courses (Assigned to Admin)
        await db.query(`INSERT INTO courses (title, description, admin_id, status, category, level, price, enrollment_count) VALUES
      (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE title=VALUES(title)`,
            [
                'Complete Web Development Bootcamp', 'Learn HTML, CSS, JavaScript, React, Node.js and more', admin.id, 'published', 'Web Development', 'beginner', 49.99, 120,
                'Advanced React & Redux', 'Master React hooks, Context API, Redux Toolkit and testing', admin.id, 'published', 'Web Development', 'advanced', 59.99, 85,
                'Python for Data Science', 'Learn Python, Pandas, NumPy, Matplotlib and Machine Learning basics', admin.id, 'published', 'Data Science', 'intermediate', 69.99, 200
            ]);

        const [courses] = await db.query('SELECT id FROM courses LIMIT 3');

        // Insert modules for each course
        for (const course of courses) {
            const [m1] = await db.query('INSERT INTO modules (course_id, title, order_index) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title)',
                [course.id, 'Getting Started', 1]);
            const [m2] = await db.query('INSERT INTO modules (course_id, title, order_index) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title)',
                [course.id, 'Core Concepts', 2]);

            // Insert lessons
            await db.query('INSERT INTO lessons (module_id, title, description, duration, order_index) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title)',
                [m1.insertId || 1, 'Introduction', 'Welcome to the course', 10, 1]);
            await db.query('INSERT INTO lessons (module_id, title, description, duration, order_index) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title)',
                [m1.insertId || 1, 'Setup & Installation', 'Setting up your development environment', 15, 2]);
            await db.query('INSERT INTO lessons (module_id, title, description, duration, order_index) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title)',
                [m2.insertId || 2, 'Core Concepts Overview', 'Understanding the fundamentals', 20, 1]);

            // Insert assignment
            await db.query('INSERT INTO assignments (course_id, title, description, max_score) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title)',
                [course.id, 'Module 1 Assignment', 'Complete the exercises from Module 1', 100]);
        }

        // Enroll students in courses
        for (let i = 0; i < studentRows.length; i++) {
            const student = studentRows[i];
            const courseIdx = i % courses.length;
            try {
                await db.query('INSERT INTO enrollments (student_id, course_id, progress) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE progress=VALUES(progress)',
                    [student.id, courses[courseIdx].id, Math.floor(Math.random() * 80) + 10]);
                // Also enroll in second course for some
                if (i < 3 && courses[1]) {
                    await db.query('INSERT INTO enrollments (student_id, course_id, progress) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE progress=VALUES(progress)',
                        [student.id, courses[1].id, Math.floor(Math.random() * 60)]);
                }
            } catch (e) { }
        }

        // Sample submissions
        const [assignments] = await db.query('SELECT id, course_id FROM assignments LIMIT 3');
        for (let i = 0; i < Math.min(studentRows.length, assignments.length); i++) {
            try {
                await db.query('INSERT INTO submissions (assignment_id, student_id, content, status) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE content=VALUES(content)',
                    [assignments[i].id, studentRows[i].id, 'This is my assignment submission. I have completed all the required tasks.', 'submitted']);
            } catch (e) { }
        }

        // Sample notifications
        await db.query(`INSERT INTO notifications (title, message, type, is_global) VALUES
      (?, ?, ?, ?), (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE title=VALUES(title)`,
            [
                'Welcome to LearnHub!', 'We are excited to have you on our platform. Start learning today!', 'announcement', 1,
                'New Courses Available', 'Check out our latest courses in Web Development and Data Science.', 'announcement', 1
            ]);

        // Activity logs
        await db.query('INSERT INTO activity_logs (user_id, action, description) VALUES (?, ?, ?)',
            [admin.id, 'SYSTEM_INIT', 'System initialized with seed data']);

        console.log('✅ Database seeded successfully!');
        console.log('\n📋 Login Credentials:');
        console.log('Admin:      admin@learnhub.com    / Password123!');
        console.log('Student:    alice@student.com     / Password123!');
    } catch (err) {
        console.error('❌ Seed failed:', err.message);
        process.exit(1);
    }
};

seed();
