import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../api/services';
import toast from 'react-hot-toast';
import { HiUserCircle, HiLockClosed, HiBell, HiSave } from 'react-icons/hi';

const Settings = () => {
    const { user } = useAuth();
    const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
    const [loading, setLoading] = useState(false);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            return toast.error('Passwords do not match');
        }
        setLoading(true);
        try {
            await authService.changePassword(passwords.oldPassword, passwords.newPassword);
            toast.success('Password updated successfully');
            setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Account Settings</h2>
                <p className="text-slate-400">Manage your profile information and security preferences.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 space-y-4">
                    <div className="card text-center p-8">
                        <div className="w-24 h-24 rounded-full bg-accent/20 border-2 border-accent/40 mx-auto flex items-center justify-center text-accent text-3xl font-bold mb-4 shadow-xl shadow-accent/10">
                            {user?.name?.[0]}
                        </div>
                        <h3 className="text-xl font-bold text-white uppercase">{user?.name}</h3>
                        <p className="text-sm text-slate-500 mb-6">{user?.role}</p>
                        <button className="text-xs font-bold text-accent hover:text-white transition-colors">Change Avatar</button>
                    </div>

                    <div className="glass p-6 space-y-3 rounded-2xl">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-white/5 pb-2">Quick Links</p>
                        <button className="w-full text-left text-sm text-slate-400 hover:text-white transition-colors py-1 flex items-center gap-2">
                            <HiBell className="text-accent" /> Notification Preferences
                        </button>
                        <button className="w-full text-left text-sm text-slate-400 hover:text-white transition-colors py-1 flex items-center gap-2">
                            <HiUserCircle className="text-accent" /> Privacy Policy
                        </button>
                    </div>
                </div>

                <div className="md:col-span-2 space-y-8">
                    <div className="card">
                        <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-6">
                            <HiUserCircle className="w-6 h-6 text-accent" />
                            <h3 className="text-lg font-bold text-white">Profile Information</h3>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                                <input disabled value={user?.name} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white opacity-50 cursor-not-allowed" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                                <input disabled value={user?.email} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white opacity-50 cursor-not-allowed" />
                            </div>
                        </div>
                        <p className="mt-6 text-xs text-slate-500 italic">Profile editing is currently restricted to administrators.</p>
                    </div>

                    <div className="card overflow-hidden relative">
                        <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-6">
                            <HiLockClosed className="w-6 h-6 text-accent" />
                            <h3 className="text-lg font-bold text-white">Change Password</h3>
                        </div>

                        <form onSubmit={handlePasswordChange} className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Current Password</label>
                                <input
                                    type="password"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-accent"
                                    value={passwords.oldPassword}
                                    onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">New Password</label>
                                    <input
                                        type="password"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-accent"
                                        value={passwords.newPassword}
                                        onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Confirm Password</label>
                                    <input
                                        type="password"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-accent"
                                        value={passwords.confirmPassword}
                                        onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <button
                                disabled={loading}
                                className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 mt-4"
                            >
                                {loading ? <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><HiSave className="w-5 h-5" /> Update Password</>}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
