import React, { useEffect, useState } from 'react';
import { adminService } from '../../api/services';
import toast from 'react-hot-toast';
import {
    HiSearch, HiUserAdd, HiPencil, HiTrash,
    HiLockClosed, HiCheckCircle, HiExclamationCircle, HiClock,
    HiX, HiEye
} from 'react-icons/hi';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filters, setFilters] = useState({ role: '', status: '' });

    // Modals state
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // create | edit
    const [currentUser, setCurrentUser] = useState(null);
    const [activityModal, setActivityModal] = useState(false);
    const [activityLogs, setActivityLogs] = useState([]);

    const [formData, setFormData] = useState({
        name: '', email: '', role: 'student', status: 'active', password: ''
    });

    const fetchUsers = async () => {
        try {
            const res = await adminService.getUsers({ ...filters, search });
            setUsers(res.data);
        } catch (err) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [filters]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchUsers();
    };

    const toggleStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
        try {
            await adminService.updateUserStatus(id, newStatus);
            toast.success(`User ${newStatus === 'active' ? 'activated' : 'suspended'}`);
            fetchUsers();
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const handleResetPassword = async (id) => {
        if (window.confirm('Reset password to "Password123!"?')) {
            try {
                await adminService.resetPassword(id, 'Password123!');
                toast.success('Password reset successfully');
            } catch (err) {
                toast.error('Reset failed');
            }
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure? This action cannot be undone.')) {
            try {
                await adminService.deleteUser(id);
                toast.success('User deleted');
                fetchUsers();
            } catch (err) {
                toast.error(err.response?.data?.message || 'Delete failed');
            }
        }
    };

    const openModal = (mode, user = null) => {
        setModalMode(mode);
        setCurrentUser(user);
        if (user) {
            setFormData({ name: user.name, email: user.email, role: user.role, status: user.status, password: '' });
        } else {
            setFormData({ name: '', email: '', role: 'student', status: 'active', password: '' });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'create') {
                await adminService.createUser(formData);
                toast.success('User created');
            } else {
                await adminService.updateUser(currentUser.id, formData);
                toast.success('User updated');
            }
            setShowModal(false);
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Operation failed');
        }
    };

    const viewActivity = async (user) => {
        setCurrentUser(user);
        setActivityModal(true);
        try {
            const res = await adminService.getUserActivity(user.id);
            setActivityLogs(res.data);
        } catch (err) {
            toast.error('Failed to load activity');
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white">User Management</h2>
                    <p className="text-slate-400">Manage all registered students and admins.</p>
                </div>
                <button
                    onClick={() => openModal('create')}
                    className="btn-primary flex items-center gap-2"
                >
                    <HiUserAdd className="w-5 h-5" /> Add User
                </button>
            </div>

            {/* Filters & Search */}
            <div className="card flex flex-col md:flex-row gap-4">
                <form onSubmit={handleSearch} className="flex-1 relative group">
                    <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-accent transition-colors" />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-white focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/10 transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </form>

                <select
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-accent/50 selection:bg-accent"
                    value={filters.role}
                    onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                >
                    <option value="" className="bg-primary text-slate-300">All Roles</option>
                    <option value="student" className="bg-primary text-slate-300">Students</option>
                    <option value="admin" className="bg-primary text-slate-300">Admins</option>
                </select>

                <select
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-accent/50 selection:bg-accent"
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                    <option value="" className="bg-primary text-slate-300">All Status</option>
                    <option value="active" className="bg-primary text-slate-300">Active</option>
                    <option value="suspended" className="bg-primary text-slate-300">Suspended</option>
                </select>
            </div>

            {/* Table */}
            <div className="card !p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5">
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">User</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Registration Date</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Last Login</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-20 text-center">
                                        <div className="h-8 w-8 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-10 text-center text-slate-500">No users found.</td>
                                </tr>
                            ) : users.map((u) => (
                                <tr key={u.id} className="hover:bg-white/5 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent text-sm font-bold border border-accent/20">
                                                {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : u.name[0]}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-white">{u.name}</p>
                                                <p className="text-xs text-slate-500">{u.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${u.role === 'admin' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`flex items-center gap-1.5 text-xs font-medium ${u.status === 'active' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            {u.status === 'active' ? <HiCheckCircle /> : <HiExclamationCircle />}
                                            {u.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500">
                                        {u.registration_date ? new Date(u.registration_date).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500">
                                        {u.last_login ? new Date(u.last_login).toLocaleDateString() : 'Never'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => viewActivity(u)} title="View Activity" className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                                                <HiEye className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleResetPassword(u.id)} title="Reset Password" className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                                                <HiLockClosed className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => openModal('edit', u)} title="Edit" className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                                                <HiPencil className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => toggleStatus(u.id, u.status)} title={u.status === 'active' ? 'Suspend' : 'Activate'} className={`p-2 rounded-lg transition-all ${u.status === 'active' ? 'text-rose-400 hover:bg-rose-400/10' : 'text-emerald-400 hover:bg-emerald-400/10'}`}>
                                                {u.status === 'active' ? <HiExclamationCircle className="w-4 h-4" /> : <HiCheckCircle className="w-4 h-4" />}
                                            </button>
                                            <button onClick={() => handleDelete(u.id)} title="Delete" className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-all">
                                                <HiTrash className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="glass-dark w-full max-w-md p-6 rounded-2xl relative animate-in zoom-in-95 duration-200">
                        <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                            <HiX className="w-6 h-6" />
                        </button>
                        <h3 className="text-xl font-bold text-white mb-6">{modalMode === 'create' ? 'Add New User' : 'Edit User'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Full Name</label>
                                <input type="text" className="input-field w-full" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Email Address</label>
                                <input type="email" className="input-field w-full" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                            </div>
                            {modalMode === 'create' && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Password</label>
                                    <input type="password" className="input-field w-full" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
                                </div>
                            )}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Role</label>
                                    <select className="input-field w-full bg-primary" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                                        <option value="student">Student</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Status</label>
                                    <select className="input-field w-full bg-primary" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                        <option value="active">Active</option>
                                        <option value="suspended">Suspended</option>
                                    </select>
                                </div>
                            </div>
                            <button type="submit" className="btn-primary w-full py-2.5 mt-4">
                                {modalMode === 'create' ? 'Create User' : 'Save Changes'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Activity Modal */}
            {activityModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="glass-dark w-full max-w-2xl p-6 rounded-2xl relative animate-in zoom-in-95 duration-200">
                        <button onClick={() => setActivityModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                            <HiX className="w-6 h-6" />
                        </button>
                        <h3 className="text-xl font-bold text-white mb-6">Activity Log: {currentUser?.name}</h3>
                        <div className="max-h-96 overflow-y-auto custom-scrollbar space-y-3">
                            {activityLogs.length === 0 ? (
                                <p className="text-slate-500 text-center py-8">No activity recorded.</p>
                            ) : activityLogs.map(log => (
                                <div key={log.id} className="bg-white/5 p-3 rounded-lg flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-semibold text-white">{log.action}</p>
                                        <p className="text-xs text-slate-400">{log.description}</p>
                                    </div>
                                    <span className="text-xs text-slate-500">{new Date(log.created_at).toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;
