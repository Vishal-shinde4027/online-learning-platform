import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { HiCheckCircle, HiPencil, HiFilter, HiClipboardList } from 'react-icons/hi';

const GradingCenter = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSubmissions = async () => {
            try {
                const res = await API.get('/submissions');
                setSubmissions(res.data);
            } catch (err) {
                toast.error('Failed to load submissions');
            } finally {
                setLoading(false);
            }
        };
        fetchSubmissions();
    }, []);

    const handleGrade = async (subId) => {
        const score = prompt('Enter score (0-100):');
        const feedback = prompt('Enter feedback:');
        if (score === null) return;

        try {
            await API.put(`/submissions/${subId}`, { score, feedback, status: 'graded' });
            toast.success('Graded successfully');
            // Refresh list
            const res = await API.get('/submissions');
            setSubmissions(res.data);
        } catch (err) {
            toast.error('Grading failed');
        }
    };

    if (loading) return <div className="card animate-pulse h-64" />;

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-white">Grading Center</h2>
                    <p className="text-slate-400">Review and grade student assignment submissions.</p>
                </div>
                <div className="flex gap-2">
                    <button className="btn bg-white/5 border border-white/10 text-slate-400 flex items-center gap-2">
                        <HiFilter /> Pending Only
                    </button>
                </div>
            </div>

            <div className="card !p-0 overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-white/10 bg-white/5">
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Student</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Assignment</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Submitted</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Score</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {submissions.length === 0 ? (
                            <tr><td colSpan="5" className="px-6 py-10 text-center text-slate-500">No submissions to grade.</td></tr>
                        ) : submissions.map((s) => (
                            <tr key={s.id} className="hover:bg-white/5 transition-colors group">
                                <td className="px-6 py-4 font-medium text-white">{s.student_name}</td>
                                <td className="px-6 py-4">
                                    <p className="text-sm text-slate-300 font-semibold">{s.assignment_title}</p>
                                    <p className="text-xs text-slate-500">{s.course_title}</p>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-500">{new Date(s.submitted_at).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    {s.score !== null ? (
                                        <span className="text-emerald-400 font-bold">{s.score}/100</span>
                                    ) : (
                                        <span className="text-amber-500 font-bold">Pending</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button
                                        onClick={() => handleGrade(s.id)}
                                        className="px-4 py-1.5 rounded-lg bg-accent text-white text-xs font-bold hover:bg-accent-hover transition-all flex items-center gap-2 ml-auto shadow-lg shadow-accent/20"
                                    >
                                        <HiPencil /> {s.score !== null ? 'Regrade' : 'Grade Now'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default GradingCenter;
