import API from './axios';

export const authService = {
    login: async (credentials) => {
        const response = await API.post('/auth/login', credentials);
        return response.data;
    },
    register: async (userData) => {
        const response = await API.post('/auth/register', userData);
        return response.data;
    },
    getMe: async () => {
        const response = await API.get('/auth/me');
        return response.data;
    },
    changePassword: async (passwords) => {
        const response = await API.put('/auth/change-password', passwords);
        return response.data;
    },
    updateProfile: async (data) => {
        const response = await API.put('/auth/profile', data, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    }
};

export const adminService = {
    getDashboard: async () => {
        const response = await API.get('/admin/dashboard');
        return response.data;
    },
    getUsers: async (params) => {
        const response = await API.get('/admin/users', { params });
        return response.data;
    },
    createUser: async (data) => {
        const response = await API.post('/admin/users', data);
        return response.data;
    },
    updateUser: async (id, data) => {
        const response = await API.put(`/admin/users/${id}`, data);
        return response.data;
    },
    deleteUser: async (id) => {
        const response = await API.delete(`/admin/users/${id}`);
        return response.data;
    },
    updateUserStatus: async (id, status) => {
        const response = await API.put(`/admin/users/${id}/status`, { status });
        return response.data;
    },
    resetPassword: async (id, newPassword) => {
        const response = await API.put(`/admin/users/${id}/reset-password`, { newPassword });
        return response.data;
    },
    getUserActivity: async (id) => {
        const response = await API.get(`/admin/users/${id}/activity`);
        return response.data;
    },
    // Analytics
    getUserGrowth: async () => {
        const response = await API.get('/analytics/user-growth');
        return response.data;
    },
    getCoursePerformance: async () => {
        const response = await API.get('/analytics/course-performance');
        return response.data;
    },
    getEngagementMetrics: async () => {
        const response = await API.get('/analytics/engagement');
        return response.data;
    },
    // Settings
    getSettings: async () => {
        const response = await API.get('/settings');
        return response.data;
    },
    updateSettings: async (settings) => {
        const response = await API.put('/settings', { settings });
        return response.data;
    },
    // Notifications
    getAllNotifications: async () => {
        const response = await API.get('/notifications/all');
        return response.data;
    },
    createNotification: async (data) => {
        const response = await API.post('/notifications', data);
        return response.data;
    },
    deleteNotification: async (id) => {
        const response = await API.delete(`/notifications/${id}`);
        return response.data;
    },
    // Search
    globalSearch: async (query) => {
        const response = await API.get(`/search?q=${query}`);
        return response.data;
    }
};

export const courseService = {
    getAll: async (params) => {
        const response = await API.get('/courses', { params });
        return response.data;
    },
    getOne: async (id) => {
        const response = await API.get(`/courses/${id}`);
        return response.data;
    },
    create: async (data) => {
        const response = await API.post('/courses', data, { headers: { 'Content-Type': 'multipart/form-data' } });
        return response.data;
    },
    update: async (id, data) => {
        const response = await API.put(`/courses/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
        return response.data;
    },
    delete: async (id) => {
        const response = await API.delete(`/courses/${id}`);
        return response.data;
    },
    togglePublish: async (id) => {
        const response = await API.put(`/courses/${id}/publish`);
        return response.data;
    },
    // Modules
    getModules: async (courseId) => {
        const response = await API.get(`/modules?course_id=${courseId}`);
        return response.data;
    },
    createModule: async (data) => {
        const response = await API.post('/modules', data);
        return response.data;
    },
    updateModule: async (id, data) => {
        const response = await API.put(`/modules/${id}`, data);
        return response.data;
    },
    deleteModule: async (id) => {
        const response = await API.delete(`/modules/${id}`);
        return response.data;
    },
    reorderModules: async (modules) => {
        const response = await API.put('/modules/reorder', { modules });
        return response.data;
    },
    // Lessons
    getLessons: async (moduleId) => {
        const response = await API.get(`/lessons?module_id=${moduleId}`);
        return response.data;
    },
    getOneLesson: async (id) => {
        const response = await API.get(`/lessons/${id}`);
        return response.data;
    },
    createLesson: async (data) => {
        const response = await API.post('/lessons', data, { headers: { 'Content-Type': 'multipart/form-data' } });
        return response.data;
    },
    updateLesson: async (id, data) => {
        const response = await API.put(`/lessons/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
        return response.data;
    },
    deleteLesson: async (id) => {
        const response = await API.delete(`/lessons/${id}`);
        return response.data;
    },
    // Assignments
    getAssignments: async (courseId) => {
        const response = await API.get(`/assignments?course_id=${courseId}`);
        return response.data;
    },
    createAssignment: async (data) => {
        const response = await API.post('/assignments', data);
        return response.data;
    },
    updateAssignment: async (id, data) => {
        const response = await API.put(`/assignments/${id}`, data);
        return response.data;
    },
    deleteAssignment: async (id) => {
        const response = await API.delete(`/assignments/${id}`);
        return response.data;
    },
    submitAssignment: async (id, data) => {
        const response = await API.post(`/assignments/${id}/submit`, data);
        return response.data;
    },
    getSubmissions: async (id) => {
        const response = await API.get(`/assignments/${id}/submissions`);
        return response.data;
    },
    gradeSubmission: async (id, data) => {
        const response = await API.put(`/assignments/submissions/${id}/grade`, data);
        return response.data;
    },
    // Enrollments
    getEnrollments: async (params) => {
        const response = await API.get('/enrollments', { params });
        return response.data;
    },
    enroll: async (courseId) => {
        const response = await API.post('/enrollments', { course_id: courseId });
        return response.data;
    },
    adminEnroll: async (studentId, courseId) => {
        const response = await API.post('/enrollments', { student_id: studentId, course_id: courseId });
        return response.data;
    }
};
