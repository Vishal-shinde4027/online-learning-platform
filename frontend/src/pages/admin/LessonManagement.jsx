import React, { useEffect, useState } from 'react';
import { courseService } from '../../api/services';
import {
    HiPlus, HiTrash, HiPencil, HiVideoCamera, HiDocumentText,
    HiUpload, HiX, HiPlay, HiTranslate, HiPaperClip
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const LessonManagement = () => {
    const [courses, setCourses] = useState([]);
    const [modules, setModules] = useState([]);
    const [lessons, setLessons] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [selectedModule, setSelectedModule] = useState('');
    const [loading, setLoading] = useState(false);

    // Modal & Form State
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [currentLesson, setCurrentLesson] = useState(null);
    const [formData, setFormData] = useState({
        title: '', description: '', duration: '', order_index: '',
        video: null, subtitle: null, resource: null
    });

    useEffect(() => {
        fetchCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse) {
            fetchModules(selectedCourse);
            setSelectedModule('');
            setLessons([]);
        }
    }, [selectedCourse]);

    useEffect(() => {
        if (selectedModule) {
            fetchLessons(selectedModule);
        } else {
            setLessons([]);
        }
    }, [selectedModule]);

    const fetchCourses = async () => {
        const res = await courseService.getAll();
        setCourses(res.data);
    };

    const fetchModules = async (courseId) => {
        const res = await courseService.getModules(courseId);
        setModules(res.data);
    };

    const fetchLessons = async (moduleId) => {
        setLoading(true);
        try {
            const res = await courseService.getLessons(moduleId);
            setLessons(res.data);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete lesson?')) {
            try {
                await courseService.deleteLesson(id);
                fetchLessons(selectedModule);
                toast.success('Lesson deleted');
            } catch (err) {
                toast.error('Failed to delete lesson');
            }
        }
    };

    const openModal = (mode, lesson = null) => {
        setModalMode(mode);
        setCurrentLesson(lesson);
        if (lesson) {
            setFormData({
                title: lesson.title,
                description: lesson.description,
                duration: lesson.duration,
                order_index: lesson.order_index,
                video: null, subtitle: null, resource: null
            });
        } else {
            setFormData({
                title: '', description: '', duration: '', order_index: lessons.length + 1,
                video: null, subtitle: null, resource: null
            });
        }
        setShowModal(true);
    };

    const handleFileChange = (e, field) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, [field]: file });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('module_id', selectedModule);
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('duration', formData.duration);
        data.append('order_index', formData.order_index);

        if (formData.video) data.append('video', formData.video);
        if (formData.subtitle) data.append('subtitle', formData.subtitle);
        if (formData.resource) data.append('resource', formData.resource);

        try {
            if (modalMode === 'create') {
                await courseService.createLesson(data);
                toast.success('Lesson created');
            } else {
                await courseService.updateLesson(currentLesson.id, data);
                toast.success('Lesson updated');
            }
            setShowModal(false);
            fetchLessons(selectedModule);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Operation failed');
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div>
                <h2 className="text-3xl font-bold text-white">Lesson Management</h2>
                <p className="text-slate-400">Manage video lessons, subtitles, and resources.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-800/50 p-6 rounded-xl border border-white/5">
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Select Course</label>
                    <select
                        className="input-field w-full bg-slate-900"
                        onChange={(e) => setSelectedCourse(e.target.value)}
                        value={selectedCourse}
                    >
                        <option value="">-- Choose Course --</option>
                        {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Select Module</label>
                    <select
                        className="input-field w-full bg-slate-900"
                        onChange={(e) => setSelectedModule(e.target.value)}
                        value={selectedModule}
                        disabled={!selectedCourse}
                    >
                        <option value="">-- Choose Module --</option>
                        {modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                    </select>
                </div>
            </div>

            {selectedModule && (
                <div className="flex justify-between items-center pt-4 border-t border-white/10">
                    <h3 className="text-xl font-bold text-white">Lessons</h3>
                    <button onClick={() => openModal('create')} className="btn-primary flex items-center gap-2">
                        <HiPlus /> Add Lesson
                    </button>
                </div>
            )}

            <div className="space-y-3">
                {loading ? (
                    <div className="text-center py-10">
                        <div className="h-8 w-8 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </div>
                ) : lessons.length === 0 && selectedModule ? (
                    <div className="text-center py-10 text-slate-500 bg-white/5 rounded-xl border border-white/5">
                        <HiVideoCamera className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        No lessons found in this module.
                    </div>
                ) : lessons.map(lesson => (
                    <div key={lesson.id} className="bg-slate-800/80 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border border-white/5 hover:border-accent/30 transition-all group">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
                                <HiVideoCamera className="w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="font-bold text-white group-hover:text-accent transition-colors">{lesson.title}</h4>
                                <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                    <span className="flex items-center gap-1"><HiPlay /> {lesson.duration} mins</span>
                                    {lesson.subtitle_url && <span className="flex items-center gap-1 text-emerald-400"><HiTranslate /> Subtitles</span>}
                                    {lesson.resource_url && <span className="flex items-center gap-1 text-amber-400"><HiPaperClip /> Resources</span>}
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2 w-full md:w-auto justify-end">
                            <button onClick={() => openModal('edit', lesson)} className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all" title="Edit">
                                <HiPencil className="w-5 h-5" />
                            </button>
                            <button onClick={() => handleDelete(lesson.id)} className="p-2 text-rose-400 hover:bg-rose-400/10 rounded-lg transition-all" title="Delete">
                                <HiTrash className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="glass-dark w-full max-w-2xl p-6 rounded-2xl relative animate-in zoom-in-95 duration-200 my-8">
                        <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                            <HiX className="w-6 h-6" />
                        </button>
                        <h3 className="text-xl font-bold text-white mb-6">{modalMode === 'create' ? 'Add New Lesson' : 'Edit Lesson'}</h3>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Lesson Title</label>
                                        <input type="text" className="input-field w-full" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-400 mb-1">Duration (mins)</label>
                                            <input type="number" className="input-field w-full" value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-400 mb-1">Sequence Order</label>
                                            <input type="number" className="input-field w-full" value={formData.order_index} onChange={e => setFormData({ ...formData, order_index: e.target.value })} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                                        <textarea className="input-field w-full h-32 resize-none" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}></textarea>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {/* Video Upload */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-2">Video Lesson</label>
                                        <div className="border border-dashed border-white/20 rounded-xl p-4 text-center hover:border-accent/50 transition-colors bg-white/5">
                                            <input type="file" accept="video/*" onChange={e => handleFileChange(e, 'video')} className="hidden" id="video-upload" />
                                            <label htmlFor="video-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                                <HiVideoCamera className="w-8 h-8 text-slate-500" />
                                                <span className="text-xs text-slate-400">{formData.video ? formData.video.name : 'Upload Video (MP4, MKV)'}</span>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Subtitle Upload */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-2">Subtitles (Optional)</label>
                                        <div className="border border-dashed border-white/20 rounded-xl p-4 text-center hover:border-accent/50 transition-colors bg-white/5">
                                            <input type="file" accept=".vtt,.srt" onChange={e => handleFileChange(e, 'subtitle')} className="hidden" id="subtitle-upload" />
                                            <label htmlFor="subtitle-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                                <HiTranslate className="w-8 h-8 text-slate-500" />
                                                <span className="text-xs text-slate-400">{formData.subtitle ? formData.subtitle.name : 'Upload Subtitles (VTT, SRT)'}</span>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Resource Upload */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-2">Resources (Optional)</label>
                                        <div className="border border-dashed border-white/20 rounded-xl p-4 text-center hover:border-accent/50 transition-colors bg-white/5">
                                            <input type="file" accept=".pdf,.doc,.docx,.zip" onChange={e => handleFileChange(e, 'resource')} className="hidden" id="resource-upload" />
                                            <label htmlFor="resource-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                                <HiPaperClip className="w-8 h-8 text-slate-500" />
                                                <span className="text-xs text-slate-400">{formData.resource ? formData.resource.name : 'Upload Resources (PDF, ZIP)'}</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary px-6 py-2">
                                    {modalMode === 'create' ? 'Add Lesson' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LessonManagement;
