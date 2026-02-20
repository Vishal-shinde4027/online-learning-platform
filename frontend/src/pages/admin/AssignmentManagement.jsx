import React, { useEffect, useState } from 'react';
import { courseService } from '../../api/services';
import { HiPlus, HiTrash, HiPencil, HiClipboardCheck, HiX, HiDownload, HiExternalLink } from 'react-icons/hi';
import toast from 'react-hot-toast';

const AssignmentManagement = () => {
    const [courses, setCourses] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [loading, setLoading] = useState(false);

    // Modal States
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showGradeModal, setShowGradeModal] = useState(false);
    const [currentAssignment, setCurrentAssignment] = useState(null);
    const [submissions, setSubmissions] = useState([]);

    // Forms
    const [formData, setFormData] = useState({ title: '', description: '', due_date: '', max_score: 100 });
    const [gradeData, setGradeData] = useState({ id: null, score: '', feedback: '' });

    useEffect(() => {
        fetchCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse) {
            fetchAssignments(selectedCourse);
        } else {
            setAssignments([]);
        }
    }, [selectedCourse]);

    const fetchCourses = async () => {
        try {
            const res = await courseService.getAll();
            setCourses(res.data);
        } catch (err) {
            toast.error('Failed to load courses');
        }
    };

    const fetchAssignments = async (courseId) => {
        setLoading(true);
        try {
            const res = await courseService.getAssignments(courseId);
            setAssignments(res.data);
        } catch (err) {
            toast.error('Failed to load assignments');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await courseService.createAssignment({ ...formData, course_id: selectedCourse });
            toast.success('Assignment created');
            setShowCreateModal(false);
            setFormData({ title: '', description: '', due_date: '', max_score: 100 });
            fetchAssignments(selectedCourse);
        } catch (err) {
            toast.error('Failed to create assignment');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete assignment? This cannot be undone.')) {
            try {
                await courseService.deleteAssignment(id);
                toast.success('Assignment deleted');
                fetchAssignments(selectedCourse);
            } catch (err) {
                toast.error('Failed to delete assignment');
            }
        }
    };

    const openGradeModal = async (assignment) => {
        setCurrentAssignment(assignment);
        setShowGradeModal(true);
        try {
            const res = await courseService.getSubmissions(assignment.id);
            setSubmissions(res.data);
        } catch (err) {
            toast.error('Failed to load submissions');
        }
    };

    const handleGrade = async (e) => {
        e.preventDefault();
        try {
            await courseService.gradeSubmission(gradeData.id, {
                score: gradeData.score,
                feedback: gradeData.feedback
            });
            toast.success('Submission graded');
            // Refresh submissions
            const res = await courseService.getSubmissions(currentAssignment.id);
            setSubmissions(res.data);
            setGradeData({ id: null, score: '', feedback: '' });
        } catch (err) {
            toast.error('Failed to submit grade');
        }
    };

    // Helper to get server URL prefix
    const getFileUrl = (path) => {
        if (!path) return '#';
        if (path.startsWith('http')) return path;
        return `${import.meta.env.VITE_API_URL}${path}`;
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div>
                <h2 className="text-3xl font-bold text-white">Assignments</h2>
                <p className="text-slate-400">Manage, track, and grade student assignments.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-center bg-slate-800/50 p-6 rounded-xl border border-white/5">
                <div className="w-full md:w-1/2">
                    <label className="block text-sm font-medium text-slate-400 mb-2">Select Course</label>
                    <select
                        className="input-field w-full bg-slate-900"
                        onChange={(e) => setSelectedCourse(e.target.value)}
                        value={selectedCourse}
                    >
                        <option value="">-- Choose a Course --</option>
                        {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                </div>

                <div className="w-full md:w-1/2 flex justify-end items-end h-full mt-4 md:mt-0">
                    <button
                        onClick={() => setShowCreateModal(true)}
                        disabled={!selectedCourse}
                        className="btn-primary flex items-center gap-2 justify-center w-full md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <HiPlus className="w-5 h-5" /> New Assignment
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {loading ? (
                    <div className="text-center py-10">
                        <div className="h-8 w-8 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </div>
                ) : assignments.length === 0 ? (
                    <div className="text-center text-slate-500 py-10 bg-white/5 rounded-xl border border-white/5">
                        {selectedCourse ? 'No assignments found. Create one!' : 'Select a course first.'}
                    </div>
                ) : (
                    assignments.map(assign => (
                        <div key={assign.id} className="bg-slate-800 p-6 rounded-xl border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group hover:border-accent/30 transition-colors">
                            <div>
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <HiClipboardCheck className="text-accent" />
                                    {assign.title}
                                </h3>
                                <p className="text-slate-400 text-sm mt-1">{assign.description}</p>
                                <div className="flex gap-4 mt-2 text-xs text-slate-500 font-mono">
                                    <span>Due: {assign.due_date ? new Date(assign.due_date).toLocaleDateString() : 'No Limit'}</span>
                                    <span>Max Score: {assign.max_score}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 w-full md:w-auto">
                                <button
                                    onClick={() => openGradeModal(assign)}
                                    className="flex-1 md:flex-none px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm font-bold flex items-center justify-center gap-2"
                                >
                                    <span>Submissions</span>
                                    <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">{assign.submission_count}</span>
                                </button>
                                <button
                                    onClick={() => handleDelete(assign.id)}
                                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-colors"
                                    title="Delete"
                                >
                                    <HiTrash className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="glass-dark w-full max-w-lg p-6 rounded-2xl relative animate-in zoom-in-95">
                        <button onClick={() => setShowCreateModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><HiX /></button>
                        <h3 className="text-xl font-bold text-white mb-6">Create Assignment</h3>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="label">Title</label>
                                <input required type="text" className="input-field w-full" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                            </div>
                            <div>
                                <label className="label">Description & Instructions</label>
                                <textarea className="input-field w-full h-24" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Explain what students need to do (e.g. Upload PDF or Write Text)"></textarea>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Due Date</label>
                                    <input type="date" className="input-field w-full" value={formData.due_date} onChange={e => setFormData({ ...formData, due_date: e.target.value })} />
                                </div>
                                <div>
                                    <label className="label">Max Score</label>
                                    <input type="number" className="input-field w-full" value={formData.max_score} onChange={e => setFormData({ ...formData, max_score: e.target.value })} />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">Create Assignment</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Grading Modal */}
            {showGradeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="glass-dark w-full max-w-4xl p-6 rounded-2xl relative animate-in zoom-in-95 max-h-[90vh] overflow-hidden flex flex-col">
                        <button onClick={() => setShowGradeModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><HiX /></button>
                        <h3 className="text-xl font-bold text-white mb-2">Grading: {currentAssignment?.title}</h3>
                        <p className="text-slate-400 text-sm mb-6">Review student submissions and provide feedback.</p>

                        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                            {submissions.length === 0 ? (
                                <div className="text-center text-slate-500 py-10">No submissions yet.</div>
                            ) : (
                                submissions.map(sub => (
                                    <div key={sub.id} className="bg-slate-800/50 p-4 rounded-xl border border-white/5 flex flex-col gap-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-bold text-white">{sub.student_name}</h4>
                                                <p className="text-xs text-slate-400">{sub.student_email}</p>
                                                <p className="text-xs text-accent mt-1">Submitted: {new Date(sub.submitted_at).toLocaleString()}</p>
                                            </div>
                                            <div className="badge badge-primary">
                                                {sub.status || 'Submitted'}
                                            </div>
                                        </div>

                                        <div className="bg-black/30 p-3 rounded-lg text-sm text-slate-300 font-mono whitespace-pre-wrap max-h-40 overflow-y-auto border border-white/5">
                                            {sub.content || <span className="text-slate-500 italic">No text content</span>}
                                        </div>

                                        {sub.file_url && (
                                            <div className="flex items-center gap-2">
                                                <a
                                                    href={getFileUrl(sub.file_url)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-accent hover:text-white flex items-center gap-1 text-sm underline"
                                                >
                                                    <HiDownload /> Download Attached File
                                                </a>
                                            </div>
                                        )}

                                        {gradeData.id === sub.id ? (
                                            <form onSubmit={handleGrade} className="mt-2 p-4 bg-slate-700/50 rounded-lg animate-in fade-in">
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                                    <div>
                                                        <label className="text-xs text-slate-400">Score (Max: {currentAssignment.max_score})</label>
                                                        <input
                                                            type="number"
                                                            max={currentAssignment.max_score}
                                                            className="input-field w-full h-9 text-sm"
                                                            value={gradeData.score}
                                                            onChange={e => setGradeData({ ...gradeData, score: e.target.value })}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="md:col-span-2">
                                                        <label className="text-xs text-slate-400">Feedback</label>
                                                        <input
                                                            type="text"
                                                            className="input-field w-full h-9 text-sm"
                                                            value={gradeData.feedback}
                                                            onChange={e => setGradeData({ ...gradeData, feedback: e.target.value })}
                                                            placeholder="Great job!"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex justify-end gap-2">
                                                    <button type="button" onClick={() => setGradeData({ id: null, score: '', feedback: '' })} className="text-xs text-slate-400 hover:text-white px-3 py-1">Cancel</button>
                                                    <button type="submit" className="btn-primary py-1 px-4 text-xs">Save Grade</button>
                                                </div>
                                            </form>
                                        ) : (
                                            <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                                                <div className="text-sm">
                                                    {sub.score !== null ? (
                                                        <span className="text-green-400 font-bold">Score: {sub.score} / {currentAssignment.max_score}</span>
                                                    ) : <span className="text-slate-500">Not Graded</span>}
                                                </div>
                                                <button
                                                    onClick={() => setGradeData({ id: sub.id, score: sub.score || '', feedback: sub.feedback || '' })}
                                                    className="text-accent hover:text-white text-sm flex items-center gap-1 font-bold"
                                                >
                                                    <HiPencil className="w-4 h-4" /> {sub.score !== null ? 'Edit Grade' : 'Grade Now'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssignmentManagement;
