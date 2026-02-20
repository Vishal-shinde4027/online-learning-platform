import React, { useEffect, useState } from 'react';
import { adminService } from '../../api/services';
import StatCard from '../../components/UI/StatCard';
import { Line, Bar } from 'react-chartjs-2';
import { commonOptions } from '../../utils/chartConfig';
import {
    HiUsers, HiAcademicCap, HiCollection, HiCheckCircle,
    HiChevronRight, HiClock
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await adminService.getDashboard();
                setData(res.data);
            } catch (err) {
                toast.error('Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="h-8 w-8 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    if (!data) return <div className="text-white text-center">Failed to load dashboard data.</div>;

    const { stats, userGrowth, coursePerformance, recentActivity } = data;

    const userGrowthData = {
        labels: userGrowth.map(d => d.month),
        datasets: [{
            label: 'New Users',
            data: userGrowth.map(d => d.count),
            borderColor: '#7c3aed',
            backgroundColor: 'rgba(124, 58, 237, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
        }]
    };

    const coursePerfData = {
        labels: coursePerformance.map(d => d.title),
        datasets: [{
            label: 'Enrollments',
            data: coursePerformance.map(d => d.enrollments),
            backgroundColor: '#7c3aed',
            borderRadius: 8,
            borderSkipped: false,
            barThickness: 32,
        }]
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Welcome Back, Admin</h2>
                <p className="text-slate-400">Here's what's happening on LearnHub today.</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Users" value={stats.totalUsers} icon={HiUsers} trend={12} />
                <StatCard title="Active Courses" value={stats.totalCourses} icon={HiAcademicCap} trend={5} color="emerald" />
                <StatCard title="Enrollments" value={stats.totalEnrollments} icon={HiCollection} trend={-2} color="amber" />
                <StatCard title="Completion Rate" value={`${stats.completionRate}%`} icon={HiCheckCircle} trend={8} color="rose" />
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <a href="/admin/users" className="card p-4 flex items-center gap-3 hover:bg-slate-700 transition-colors group">
                    <div className="bg-violet-500/20 text-violet-400 p-2 rounded-lg group-hover:scale-110 transition-transform"><HiUsers /></div>
                    <span className="font-semibold text-white">Manage Users</span>
                </a>
                <a href="/admin/courses" className="card p-4 flex items-center gap-3 hover:bg-slate-700 transition-colors group">
                    <div className="bg-emerald-500/20 text-emerald-400 p-2 rounded-lg group-hover:scale-110 transition-transform"><HiAcademicCap /></div>
                    <span className="font-semibold text-white">Add Course</span>
                </a>
                <a href="/admin/settings" className="card p-4 flex items-center gap-3 hover:bg-slate-700 transition-colors group">
                    <div className="bg-amber-500/20 text-amber-400 p-2 rounded-lg group-hover:scale-110 transition-transform"><HiCollection /></div>
                    <span className="font-semibold text-white">Settings</span>
                </a>
                <a href="/admin/analytics" className="card p-4 flex items-center gap-3 hover:bg-slate-700 transition-colors group">
                    <div className="bg-rose-500/20 text-rose-400 p-2 rounded-lg group-hover:scale-110 transition-transform"><HiCheckCircle /></div>
                    <span className="font-semibold text-white">Analytics</span>
                </a>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="card h-96">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-white">User Growth</h3>
                        <span className="text-xs font-medium text-slate-500 uppercase">Last 6 Months</span>
                    </div>
                    <div className="h-64">
                        <Line data={userGrowthData} options={commonOptions} />
                    </div>
                </div>

                <div className="card h-96">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-white">Top Courses</h3>
                        <span className="text-xs font-medium text-slate-500 uppercase">By Enrollments</span>
                    </div>
                    <div className="h-64">
                        <Bar data={coursePerfData} options={commonOptions} />
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="card">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-white">Recent Activity</h3>
                    <button className="text-accent hover:text-accent-hover text-sm font-medium flex items-center gap-1">
                        View All <HiChevronRight strokeWidth={2} />
                    </button>
                </div>

                <div className="space-y-4">
                    {recentActivity.map((log) => (
                        <div key={log.id} className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all group">
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${log.action.includes('CREATE') ? 'bg-emerald-500/20 text-emerald-400' :
                                    log.action.includes('DELETE') ? 'bg-rose-500/20 text-rose-400' : 'bg-accent/20 text-accent'
                                    }`}>
                                    <HiClock className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-white">{log.action.replace('_', ' ')}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">{log.description}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-medium text-slate-400">{new Date(log.created_at).toLocaleDateString()}</p>
                                <p className="text-[10px] text-slate-600 mt-1 uppercase tracking-wider">{log.user_name || 'System'}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
