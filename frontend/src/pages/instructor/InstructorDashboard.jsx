import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import StatCard from '../../components/UI/StatCard';
import { HiAcademicCap, HiUsers, HiDocumentReport, HiClock } from 'react-icons/hi';

const InstructorDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await API.get('/analytics/engagement'); // Mocking instructor specific stats
                setStats(res.data.data);
            } catch (err) {
                // Fallback for demo
                setStats({ totalCourses: 2, totalStudents: 45, pendingAssignments: 12, avgProgress: 68 });
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="h-64 card animate-pulse" />;

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Instructor Hub</h2>
                <p className="text-slate-400">Manage your students and monitor course participation.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="My Courses" value={stats.totalCourses} icon={HiAcademicCap} />
                <StatCard title="Total Students" value={stats.totalStudents} icon={HiUsers} color="emerald" />
                <StatCard title="Pending Review" value={stats.pendingAssignments} icon={HiClock} color="amber" />
                <StatCard title="Avg. Completion" value={`${stats.avgProgress}%`} icon={HiDocumentReport} color="rose" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 card">
                    <h3 className="text-lg font-bold text-white mb-6">Recent Submissions</h3>
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between group hover:bg-white/10 transition-all cursor-pointer">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold">S</div>
                                    <div>
                                        <p className="text-sm font-bold text-white">Student {i}</p>
                                        <p className="text-[10px] text-slate-500">React Advanced Hooks • Module 2</p>
                                    </div>
                                </div>
                                <button className="text-xs font-bold text-accent px-3 py-1 bg-accent/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">Grade</button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <h3 className="text-lg font-bold text-white mb-6">Instructor Tips</h3>
                    <div className="space-y-4">
                        <div className="p-4 rounded-xl bg-accent/5 border border-accent/20">
                            <p className="text-xs font-bold text-accent uppercase tracking-widest mb-1">Engagement</p>
                            <p className="text-sm text-slate-300 italic">"Try adding a weekly challenge to Module 2 to boost student participation."</p>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Grading</p>
                            <p className="text-sm text-slate-300">You have 12 assignments waiting for your feedback.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InstructorDashboard;
