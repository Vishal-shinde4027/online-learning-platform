import React, { useEffect, useState } from 'react';
import { adminService, authService } from '../../api/services';
import { HiSave, HiLockClosed, HiGlobeAlt, HiChip } from 'react-icons/hi';
import toast from 'react-hot-toast';

const Settings = () => {
    const [activeTab, setActiveTab] = useState('platform');
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(false);

    // Password Form
    const [passData, setPassData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const res = await adminService.getSettings();
            setSettings(res.data);
        } catch (err) {
            toast.error('Failed to load settings');
        } finally {
            setLoading(false);
        }
    };

    const handlePlatformSave = async (e) => {
        e.preventDefault();
        const updates = [
            { key: 'site_name', value: settings.general?.site_name, group: 'general' },
            { key: 'support_email', value: settings.general?.support_email, group: 'general' },
            { key: 'maintenance_mode', value: settings.general?.maintenance_mode, group: 'general' }
        ];

        try {
            await adminService.updateSettings(updates);
            toast.success('Platform settings saved');
        } catch (err) {
            toast.error('Failed to save settings');
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passData.newPassword !== passData.confirmPassword) return toast.error('Passwords do not match');

        try {
            await authService.changePassword({
                currentPassword: passData.currentPassword,
                newPassword: passData.newPassword
            });
            toast.success('Password updated successfully');
            setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Password update failed');
        }
    };

    const handleLanguageSave = async (e) => {
        e.preventDefault();
        const updates = [
            { key: 'default_language', value: settings.i18n?.default_language, group: 'i18n' },
            { key: 'timezone', value: settings.i18n?.timezone, group: 'i18n' }
        ];
        try {
            await adminService.updateSettings(updates);
            toast.success('Language settings saved');
        } catch (err) {
            toast.error('Failed to save settings');
        }
    };

    const updateSettingState = (group, key, value) => {
        setSettings(prev => ({
            ...prev,
            [group]: {
                ...prev[group],
                [key]: value
            }
        }));
    };

    if (loading) return <div className="text-center py-20 text-white">Loading settings...</div>;

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div>
                <h2 className="text-3xl font-bold text-white">Settings</h2>
                <p className="text-slate-400">Configure platform preferences and security.</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-white/10 pb-1">
                <button
                    onClick={() => setActiveTab('platform')}
                    className={`px-4 py-2 text-sm font-bold rounded-t-lg transition-colors ${activeTab === 'platform' ? 'bg-accent text-white' : 'text-slate-400 hover:text-white'}`}
                >
                    <div className="flex items-center gap-2"><HiChip /> Platform</div>
                </button>
                <button
                    onClick={() => setActiveTab('security')}
                    className={`px-4 py-2 text-sm font-bold rounded-t-lg transition-colors ${activeTab === 'security' ? 'bg-accent text-white' : 'text-slate-400 hover:text-white'}`}
                >
                    <div className="flex items-center gap-2"><HiLockClosed /> Security</div>
                </button>
                <button
                    onClick={() => setActiveTab('language')}
                    className={`px-4 py-2 text-sm font-bold rounded-t-lg transition-colors ${activeTab === 'language' ? 'bg-accent text-white' : 'text-slate-400 hover:text-white'}`}
                >
                    <div className="flex items-center gap-2"><HiGlobeAlt /> Language & Region</div>
                </button>
            </div>

            {/* Platform Settings */}
            {activeTab === 'platform' && (
                <div className="bg-slate-800/50 p-6 rounded-xl border border-white/5 animate-in slide-in-from-left-4">
                    <h3 className="text-xl font-bold text-white mb-6">General Configuration</h3>
                    <form onSubmit={handlePlatformSave} className="space-y-4 max-w-2xl">
                        <div>
                            <label className="label">Site Name</label>
                            <input
                                type="text"
                                className="input-field w-full"
                                value={settings.general?.site_name || ''}
                                onChange={e => updateSettingState('general', 'site_name', e.target.value)}
                                placeholder="e.g. LearnHub"
                            />
                        </div>
                        <div>
                            <label className="label">Support Email</label>
                            <input
                                type="email"
                                className="input-field w-full"
                                value={settings.general?.support_email || ''}
                                onChange={e => updateSettingState('general', 'support_email', e.target.value)}
                                placeholder="support@example.com"
                            />
                        </div>
                        <div className="flex items-center gap-3 pt-2">
                            <input
                                type="checkbox"
                                id="maintenance"
                                className="w-5 h-5 accent-accent"
                                checked={settings.general?.maintenance_mode === 'true'}
                                onChange={e => updateSettingState('general', 'maintenance_mode', e.target.checked ? 'true' : 'false')}
                            />
                            <label htmlFor="maintenance" className="text-slate-300">Enable Maintenance Mode</label>
                        </div>
                        <div className="pt-4">
                            <button type="submit" className="btn-primary flex items-center gap-2">
                                <HiSave /> Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
                <div className="bg-slate-800/50 p-6 rounded-xl border border-white/5 animate-in slide-in-from-left-4">
                    <h3 className="text-xl font-bold text-white mb-6">Change Password</h3>
                    <form onSubmit={handlePasswordChange} className="space-y-4 max-w-xl">
                        <div>
                            <label className="label">Current Password</label>
                            <input
                                type="password"
                                className="input-field w-full"
                                value={passData.currentPassword}
                                onChange={e => setPassData({ ...passData, currentPassword: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="label">New Password</label>
                            <input
                                type="password"
                                className="input-field w-full"
                                value={passData.newPassword}
                                onChange={e => setPassData({ ...passData, newPassword: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="label">Confirm New Password</label>
                            <input
                                type="password"
                                className="input-field w-full"
                                value={passData.confirmPassword}
                                onChange={e => setPassData({ ...passData, confirmPassword: e.target.value })}
                                required
                            />
                        </div>
                        <div className="pt-4">
                            <button type="submit" className="btn-primary flex items-center gap-2">
                                <HiSave /> Update Password
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Language Settings */}
            {activeTab === 'language' && (
                <div className="bg-slate-800/50 p-6 rounded-xl border border-white/5 animate-in slide-in-from-left-4">
                    <h3 className="text-xl font-bold text-white mb-6">Localization</h3>
                    <form onSubmit={handleLanguageSave} className="space-y-4 max-w-xl">
                        <div>
                            <label className="label">Default Language</label>
                            <select
                                className="input-field w-full"
                                value={settings.i18n?.default_language || 'en'}
                                onChange={e => updateSettingState('i18n', 'default_language', e.target.value)}
                            >
                                <option value="en">English (US)</option>
                                <option value="es">Spanish</option>
                                <option value="fr">French</option>
                                <option value="de">German</option>
                            </select>
                        </div>
                        <div>
                            <label className="label">Timezone</label>
                            <select
                                className="input-field w-full"
                                value={settings.i18n?.timezone || 'UTC'}
                                onChange={e => updateSettingState('i18n', 'timezone', e.target.value)}
                            >
                                <option value="UTC">UTC</option>
                                <option value="EST">Eastern Standard Time (EST)</option>
                                <option value="PST">Pacific Standard Time (PST)</option>
                                <option value="IST">Indian Standard Time (IST)</option>
                            </select>
                        </div>
                        <div className="pt-4">
                            <button type="submit" className="btn-primary flex items-center gap-2">
                                <HiSave /> Save Preferences
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Settings;
