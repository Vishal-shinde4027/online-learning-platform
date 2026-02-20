# LearnHub Online Learning Platform

A comprehensive Online Learning Platform with Admin, Instructor, and Student panels. Developed with a high-end glassmorphism design.

## Prerequisites

- **Node.js**: v16+ recommended
- **MySQL**: 8.0+ recommended
- **NPM**: Standard package manager

---

## 🏗️ 1. Database Setup

1. Open your MySQL client (Command Line, Workbench, or XAMPP).
2. Create a new database:
   ```sql
   CREATE DATABASE learning_platform;
   ```
3. Import the schema provided in `backend/schema.sql` into the `learning_platform` database.
   - **For Windows (PowerShell)**:
     ```powershell
     Get-Content backend/schema.sql | mysql -u root -p learning_platform
     ```
   - **For Linux/MacOS**:
     ```bash
     mysql -u root -p learning_platform < backend/schema.sql
     ```

---

## ⚙️ 2. Backend Setup

1. **Navigate to the backend folder**:
   ```bash
   cd backend
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   Open the `.env` file in the `backend` folder and update the following:
   ```env
   DB_PASSWORD=your_mysql_password
   JWT_SECRET=your_secret_key
   ```
4. **Start the server**:
   ```bash
   npm run dev
   ```
   *The server should run on http://localhost:5000*

---

## 💻 3. Frontend Setup

1. **Navigate to the frontend folder**:
   ```bash
   cd frontend
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Start the development server**:
   ```bash
   npm run dev
   ```
   *The application should be accessible on http://localhost:5173*

---

## 🔑 4. Demo Credentials

You can find current users in the `users` table after running the server or add a new one via the platform.

- **Admin**: Create via sign up or database insert with `role='admin'`.
- **Instructor**: Register via the /register page.
- **Student**: Register via the /register page.

---

## 🚀 Key Features

| Panel | Action |
| :--- | :--- |
| **Admin** | Manage users, view global analytics, oversee courses. |
| **Instructor** | Create/Edit courses, grade assignments, view student stats. |
| **Student** | Browse catalog, enroll, watch lessons, submit work. |

---

Developed with ❤️ using React, Node.js, and Tailwind CSS.


loging admin panal

email= admin@gmail.com
password= admin
