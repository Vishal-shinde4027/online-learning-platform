import React, { useEffect, useState } from 'react';
import { adminService } from '../../api/services';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
);

const AdminAnalytics = () => {
    const [growthData, setGrowthData] = useState(null);
    const [performanceData, setPerformanceData] = useState(null);
    const [engagementData, setEngagementData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [growth, performance, engagement] = await Promise.all([
                    adminService.getUserGrowth(),
                    adminService.getCoursePerformance(),
                    adminService.getEngagementMetrics()
                ]);

                // User Growth Config
                setGrowthData({
                    labels: growth.data.map(d => d.month),
                    datasets: [{
                        label: 'New Students',
                        data: growth.data.map(d => d.count),
                        backgroundColor: '#8b5cf6',
                        borderColor: '#7c3aed',
                        borderWidth: 1,
                    }]
                });

                // Performance Config
                setPerformanceData({
                    labels: performance.data.map(d => d.title),
                    datasets: [
                        {
                            label: 'Enrollments',
                            data: performance.data.map(d => d.enrollments),
                            backgroundColor: '#10b981',
                        },
                        {
                            label: 'Avg Progress (%)',
                            data: performance.data.map(d => d.avg_progress),
                            backgroundColor: '#3b82f6',
                        }
                    ]
                });

                setEngagementData(engagement.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="text-white text-center py-20">Loading analytics...</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div>
                <h2 className="text-3xl font-bold text-white">Analytics Dashboard</h2>
                <p className="text-slate-400">Deep dive into platform performance.</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card p-6 border-l-4 border-l-violet-500">
                    <h3 className="text-slate-400 text-sm font-bold uppercase">Active Users (7d)</h3>
                    <p className="text-3xl font-bold text-white mt-2">{engagementData?.activeUsers || 0}</p>
                </div>
                <div className="card p-6 border-l-4 border-l-emerald-500">
                    <h3 className="text-slate-400 text-sm font-bold uppercase">Total Submissions</h3>
                    <p className="text-3xl font-bold text-white mt-2">{engagementData?.totalSubmissions || 0}</p>
                </div>
                <div className="card p-6 border-l-4 border-l-blue-500">
                    <h3 className="text-slate-400 text-sm font-bold uppercase">Avg. Completion Rate</h3>
                    <p className="text-3xl font-bold text-white mt-2">{engagementData?.avgCompletion || 0}%</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* User Growth Chart */}
                <div className="card p-6">
                    <h3 className="text-xl font-bold text-white mb-6">User Growth Trend</h3>
                    <div className="h-64">
                        {growthData && <Line
                            data={growthData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                scales: {
                                    y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#94a3b8' } },
                                    x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                                },
                                plugins: { legend: { labels: { color: '#fff' } } }
                            }}
                        />}
                    </div>
                </div>

                {/* Course Performance Chart */}
                <div className="card p-6">
                    <h3 className="text-xl font-bold text-white mb-6">Top Courses</h3>
                    <div className="h-64">
                        {performanceData && <Bar
                            data={performanceData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                scales: {
                                    y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#94a3b8' } },
                                    x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                                },
                                plugins: { legend: { labels: { color: '#fff' } } }
                            }}
                        />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminAnalytics;
