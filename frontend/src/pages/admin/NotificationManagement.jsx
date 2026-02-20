import React, { useEffect, useState } from 'react';
import { adminService } from '../../api/services';
import { HiPaperAirplane, HiTrash, HiBell, HiSpeakerphone } from 'react-icons/hi';
import toast from 'react-hot-toast';

const NotificationManagement = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        message: '',
        type: 'info',
        is_global: true,
        user_id: ''
    });

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await adminService.getAllNotifications();
            setNotifications(res.data);
        } catch (err) {
            toast.error('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await adminService.createNotification(formData);
            toast.success('Notification sent successfully');
            setFormData({ title: '', message: '', type: 'info', is_global: true, user_id: '' });
            fetchNotifications();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send notification');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this notification?')) return;
        try {
            await adminService.deleteNotification(id);
            toast.success('Notification deleted');
            fetchNotifications();
        } catch (err) {
            toast.error('Failed to delete notification');
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div>
                <h2 className="text-3xl font-bold text-white">Notifications Center</h2>
                <p className="text-slate-400">Send announcements and alerts to users.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Send Notification Form */}
                <div className="lg:col-span-1">
                    <div className="bg-slate-800/50 p-6 rounded-xl border border-white/5 sticky top-6">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <HiPaperAirplane className="text-accent" /> Send New
                        </h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="label">Title</label>
                                <input
                                    type="text"
                                    className="input-field w-full"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="e.g. System Maintenance"
                                />
                            </div>
                            <div>
                                <label className="label">Message</label>
                                <textarea
                                    className="input-field w-full h-32"
                                    value={formData.message}
                                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                                    required
                                    placeholder="Enter notification content..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Type</label>
                                    <select
                                        className="input-field w-full"
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="info">Info</option>
                                        <option value="success">Success</option>
                                        <option value="warning">Warning</option>
                                        <option value="error">Error</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="label">Target</label>
                                    <select
                                        className="input-field w-full"
                                        value={formData.is_global ? 'all' : 'user'}
                                        onChange={e => setFormData({ ...formData, is_global: e.target.value === 'all', user_id: '' })}
                                    >
                                        <option value="all">All Users</option>
                                        <option value="user">Specific User</option>
                                    </select>
                                </div>
                            </div>

                            {!formData.is_global && (
                                <div className="animate-in fade-in slide-in-from-top-2">
                                    <label className="label">User ID</label>
                                    <input
                                        type="number"
                                        className="input-field w-full"
                                        value={formData.user_id}
                                        onChange={e => setFormData({ ...formData, user_id: e.target.value })}
                                        required={!formData.is_global}
                                        placeholder="Enter Student ID"
                                    />
                                </div>
                            )}

                            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 mt-4">
                                <HiSpeakerphone /> Send Notification
                            </button>
                        </form>
                    </div>
                </div>

                {/* Notifications List */}
                <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-xl font-bold text-white mb-4">Recent History</h3>
                    {loading ? (
                        <div className="text-center py-10 text-slate-500">Loading history...</div>
                    ) : notifications.length === 0 ? (
                        <div className="text-center py-10 text-slate-500 bg-slate-800/30 rounded-xl border border-dashed border-slate-700">
                            No notifications sent yet.
                        </div>
                    ) : (
                        notifications.map(notif => (
                            <div key={notif.id} className="bg-slate-800/50 p-4 rounded-xl border border-white/5 flex items-start justify-between group hover:border-white/10 transition-colors">
                                <div className="flex gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 
                                        ${notif.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' :
                                            notif.type === 'warning' ? 'bg-amber-500/20 text-amber-400' :
                                                notif.type === 'error' ? 'bg-rose-500/20 text-rose-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                        <HiBell />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-bold text-white">{notif.title}</h4>
                                            {notif.is_global ? (
                                                <span className="text-[10px] bg-accent/20 text-accent px-2 py-0.5 rounded-full uppercase font-bold tracking-wider">Global</span>
                                            ) : (
                                                <span className="text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">
                                                    User: {notif.user_name || notif.user_id}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-slate-400 text-sm mb-2">{notif.message}</p>
                                        <span className="text-xs text-slate-600">{new Date(notif.created_at).toLocaleString()}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(notif.id)}
                                    className="p-2 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                >
                                    <HiTrash />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotificationManagement;
