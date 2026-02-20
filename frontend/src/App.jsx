import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import AppLayout from './components/Layout/AppLayout';

// Lazy Load Pages
const Login = React.lazy(() => import('./pages/Login'));
const Register = React.lazy(() => import('./pages/Register'));
const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));
const UserManagement = React.lazy(() => import('./pages/admin/UserManagement'));
const CourseManagement = React.lazy(() => import('./pages/admin/CourseManagement'));
const ModuleManagement = React.lazy(() => import('./pages/admin/ModuleManagement'));
const LessonManagement = React.lazy(() => import('./pages/admin/LessonManagement'));
const AssignmentManagement = React.lazy(() => import('./pages/admin/AssignmentManagement'));
const NotificationManagement = React.lazy(() => import('./pages/admin/NotificationManagement'));
const EnrollmentManagement = React.lazy(() => import('./pages/admin/EnrollmentManagement'));
const AdminAnalytics = React.lazy(() => import('./pages/admin/AdminAnalytics'));
const Settings = React.lazy(() => import('./pages/admin/Settings'));



// Loading Component
const Loading = () => (
  <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white">
    <div className="animate-spin rounded-full h-12 w-12 border-4 border-accent border-t-transparent"></div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <Suspense fallback={<Loading />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AppLayout />
              </ProtectedRoute>
            }>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="courses" element={<CourseManagement />} />
              <Route path="modules" element={<ModuleManagement />} />
              <Route path="lessons" element={<LessonManagement />} />
              <Route path="assignments" element={<AssignmentManagement />} />
              <Route path="assignments" element={<AssignmentManagement />} />
              <Route path="enrollments" element={<EnrollmentManagement />} />
              <Route path="notifications" element={<NotificationManagement />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="settings" element={<Settings />} />
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />

            {/* Redirects */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;
