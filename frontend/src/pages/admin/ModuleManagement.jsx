import React, { useEffect, useState } from 'react';
import { courseService } from '../../api/services';
import { HiPlus, HiTrash, HiPencil, HiChevronUp, HiChevronDown, HiX, HiViewList } from 'react-icons/hi';
import toast from 'react-hot-toast';

const ModuleManagement = () => {
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [modules, setModules] = useState([]);
    const [loading, setLoading] = useState(false);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [currentModule, setCurrentModule] = useState(null);
    const [formData, setFormData] = useState({ title: '', description: '' });

    useEffect(() => {
        fetchCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse) {
            fetchModules(selectedCourse);
        } else {
            setModules([]);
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

    const fetchModules = async (courseId) => {
        setLoading(true);
        try {
            const res = await courseService.getModules(courseId);
            setModules(res.data);
        } catch (err) {
            toast.error('Failed to load modules');
        } finally {
            setLoading(false);
        }
    };

    const openModal = (mode, module = null) => {
        setModalMode(mode);
        setCurrentModule(module);
        if (module) {
            setFormData({ title: module.title, description: module.description });
        } else {
            setFormData({ title: '', description: '' });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'create') {
                await courseService.createModule({
                    course_id: selectedCourse,
                    ...formData,
                    order_index: modules.length + 1
                });
                toast.success('Module created');
            } else {
                await courseService.updateModule(currentModule.id, {
                    ...formData,
                    order_index: currentModule.order_index
                });
                toast.success('Module updated');
            }
            setShowModal(false);
            fetchModules(selectedCourse);
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this module? All lessons within it will be deleted.')) {
            try {
                await courseService.deleteModule(id);
                toast.success('Module deleted');
                fetchModules(selectedCourse);
            } catch (err) {
                toast.error('Failed to delete module');
            }
        }
    };

    const handleReorder = async (index, direction) => {
        const newModules = [...modules];
        if (direction === 'up' && index > 0) {
            [newModules[index], newModules[index - 1]] = [newModules[index - 1], newModules[index]];
        } else if (direction === 'down' && index < newModules.length - 1) {
            [newModules[index], newModules[index + 1]] = [newModules[index + 1], newModules[index]];
        } else {
            return;
        }

        // Optimistic UI update
        setModules(newModules);

        // Prepare payload
        const reordered = newModules.map((m, idx) => ({
            id: m.id,
            order_index: idx + 1
        }));

        try {
            await courseService.reorderModules(reordered);
        } catch (err) {
            toast.error('Failed to save order');
            fetchModules(selectedCourse); // Revert on error
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div>
                <h2 className="text-3xl font-bold text-white">Module Management</h2>
                <p className="text-slate-400">Organize course content and learning paths.</p>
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
                        onClick={() => openModal('create')}
                        disabled={!selectedCourse}
                        className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto justify-center"
                    >
                        <HiPlus className="w-5 h-5" /> Add Module
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-10">
                        <div className="h-8 w-8 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </div>
                ) : modules.length === 0 ? (
                    <div className="text-center text-slate-500 py-10 bg-white/5 rounded-xl border border-white/5">
                        <HiViewList className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        {selectedCourse ? 'No modules found. Create your first module!' : 'Select a course to view modules.'}
                    </div>
                ) : (
                    modules.map((module, index) => (
                        <div key={module.id} className="bg-slate-800 p-4 rounded-xl border border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 group hover:border-accent/50 transition-colors">
                            <div className="flex items-center gap-4 flex-1">
                                <div className="flex flex-col gap-1">
                                    <button
                                        onClick={() => handleReorder(index, 'up')}
                                        disabled={index === 0}
                                        className="p-1 text-slate-500 hover:text-accent disabled:opacity-30 transition-colors"
                                    >
                                        <HiChevronUp />
                                    </button>
                                    <button
                                        onClick={() => handleReorder(index, 'down')}
                                        disabled={index === modules.length - 1}
                                        className="p-1 text-slate-500 hover:text-accent disabled:opacity-30 transition-colors"
                                    >
                                        <HiChevronDown />
                                    </button>
                                </div>
                                <div className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 font-bold border border-white/10">
                                    {index + 1}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">{module.title}</h3>
                                    <p className="text-slate-400 text-sm line-clamp-1">{module.description || 'No description'}</p>
                                    <span className="text-xs text-accent bg-accent/10 px-2 py-0.5 rounded mt-1 inline-block">
                                        {module.lesson_count || 0} Lessons
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-2 w-full md:w-auto justify-end">
                                <button
                                    onClick={() => openModal('edit', module)}
                                    className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                                    title="Edit"
                                >
                                    <HiPencil className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => handleDelete(module.id)}
                                    className="p-2 text-rose-400 hover:bg-rose-400/10 rounded-lg transition-all"
                                    title="Delete"
                                >
                                    <HiTrash className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="glass-dark w-full max-w-md p-6 rounded-2xl relative animate-in zoom-in-95 duration-200">
                        <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                            <HiX className="w-5 h-5" />
                        </button>
                        <h3 className="text-xl font-bold text-white mb-6">
                            {modalMode === 'create' ? 'Create New Module' : 'Edit Module'}
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Module Title</label>
                                <input
                                    type="text"
                                    className="input-field w-full"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="e.g. Introduction to React"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                                <textarea
                                    className="input-field w-full h-24 resize-none"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Brief summary of this module..."
                                ></textarea>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary px-6 py-2">
                                    {modalMode === 'create' ? 'Create Module' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ModuleManagement;
