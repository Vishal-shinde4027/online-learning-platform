import React, { useEffect, useState } from 'react';
import { courseService, adminService } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
    HiPlus, HiPencil, HiTrash, HiEye,
    HiCheckCircle, HiXCircle, HiAcademicCap,
    HiSearch, HiX, HiUpload
} from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';

const CourseManagement = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [currentCourse, setCurrentCourse] = useState(null);
    const [formData, setFormData] = useState({
        title: '', description: '', category: '', level: 'beginner', price: 0, thumbnail: null
    });
    const [preview, setPreview] = useState(null);

    const fetchCourses = async () => {
        try {
            const res = await courseService.getAll();
            setCourses(res.data);
        } catch (err) {
            toast.error('Failed to load courses');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this course?')) {
            try {
                await courseService.delete(id);
                toast.success('Course deleted');
                fetchCourses();
            } catch (err) {
                toast.error('Failed to delete course');
            }
        }
    };

    const handleTogglePublish = async (id) => {
        try {
            const res = await courseService.togglePublish(id);
            toast.success(res.message);
            fetchCourses();
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    const openModal = (mode, course = null) => {
        setModalMode(mode);
        setCurrentCourse(course);
        if (course) {
            setFormData({
                title: course.title,
                description: course.description,
                category: course.category,
                level: course.level,
                price: course.price,
                thumbnail: null // Don't preserve file object
            });
            setPreview(course.thumbnail);
        } else {
            setFormData({ title: '', description: '', category: '', level: 'beginner', price: 0, thumbnail: null });
            setPreview(null);
        }
        setShowModal(true);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, thumbnail: file });
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (formData[key] !== null) data.append(key, formData[key]);
        });

        try {
            if (modalMode === 'create') {
                await courseService.create(data);
                toast.success('Course created');
            } else {
                await courseService.update(currentCourse.id, data);
                toast.success('Course updated');
            }
            setShowModal(false);
            fetchCourses();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Operation failed');
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-white">Course Management</h2>
                    <p className="text-slate-400">Create, edit, and organize learning content.</p>
                </div>
                <button
                    onClick={() => openModal('create')}
                    className="btn-primary flex items-center gap-2"
                >
                    <HiPlus className="w-5 h-5" /> New Course
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    [1, 2, 3].map(i => (
                        <div key={i} className="card h-96 animate-pulse bg-white/5 border-white/10"></div>
                    ))
                ) : courses.length === 0 ? (
                    <div className="col-span-full card py-20 text-center">
                        <HiAcademicCap className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                        <p className="text-slate-500 text-lg">No courses available yet.</p>
                    </div>
                ) : courses.map((course) => (
                    <div key={course.id} className="card group relative overflow-hidden transition-all duration-300 hover:scale-[1.02] flex flex-col h-full">
                        <div className="absolute top-4 right-4 z-10">
                            <button
                                onClick={() => handleTogglePublish(course.id)}
                                className={`px-2 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 cursor-pointer transition-colors backdrop-blur-md shadow-lg ${course.status === 'published' ? 'bg-emerald-500/80 text-white' : 'bg-amber-500/80 text-white'
                                    }`}>
                                {course.status === 'published' ? <HiCheckCircle /> : <HiXCircle />}
                                {course.status}
                            </button>
                        </div>

                        <div className="aspect-video mb-4 rounded-xl overflow-hidden bg-slate-800 relative group-hover:shadow-[0_0_30px_rgba(124,58,237,0.3)] transition-all">
                            {course.thumbnail ? (
                                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-600 bg-white/5">
                                    <HiAcademicCap className="w-12 h-12" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60"></div>

                            <div className="absolute bottom-3 left-3 right-3 flex justify-between text-xs text-white font-medium">
                                <span className="bg-black/50 px-2 py-1 rounded backdrop-blur-sm">{course.enrollment_count || 0} Enrolled</span>
                                <span className="bg-black/50 px-2 py-1 rounded backdrop-blur-sm">{course.module_count || 0} Modules</span>
                            </div>
                        </div>

                        <div className="space-y-3 flex-1 flex flex-col">
                            <div>
                                <h3 className="text-xl font-bold text-white truncate group-hover:text-accent transition-colors mb-1">{course.title}</h3>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full">{course.category || 'General'}</span>
                                    <span className="text-xs bg-white/10 text-slate-300 px-2 py-0.5 rounded-full capitalize">{course.level || 'Beginner'}</span>
                                </div>
                                <p className="text-sm text-slate-400 line-clamp-2">{course.description}</p>
                            </div>

                            <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center text-xs text-white font-bold shadow-lg">
                                        {course.admin_name?.[0] || 'A'}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs text-slate-300 font-semibold">{course.admin_name || 'Admin'}</span>
                                        <span className="text-[10px] text-slate-500 uppercase tracking-wider">Instructor</span>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => openModal('edit', course)}
                                        className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all" title="Edit"
                                    >
                                        <HiPencil className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(course.id)}
                                        className="p-2 text-rose-400 hover:bg-rose-400/10 rounded-lg transition-all" title="Delete"
                                    >
                                        <HiTrash className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => navigate(`/admin/modules/${course.id}`)}
                                        className="p-2 text-accent hover:bg-accent/10 rounded-lg transition-all" title="Manage Modules"
                                    >
                                        <HiEye className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="glass-dark w-full max-w-2xl p-6 rounded-2xl relative animate-in zoom-in-95 duration-200 my-8">
                        <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                            <HiX className="w-6 h-6" />
                        </button>
                        <h3 className="text-xl font-bold text-white mb-6">{modalMode === 'create' ? 'Create New Course' : 'Edit Course'}</h3>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Course Title</label>
                                        <input type="text" className="input-field w-full" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Category</label>
                                        <input type="text" className="input-field w-full" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="e.g. Web Development" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-400 mb-1">Level</label>
                                            <select className="input-field w-full bg-primary" value={formData.level} onChange={e => setFormData({ ...formData, level: e.target.value })}>
                                                <option value="beginner">Beginner</option>
                                                <option value="intermediate">Intermediate</option>
                                                <option value="advanced">Advanced</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-400 mb-1">Price ($)</label>
                                            <input type="number" className="input-field w-full" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} min="0" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                                        <textarea className="input-field w-full h-32 resize-none" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required></textarea>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Thumbnail</label>
                                    <div className={`border-2 border-dashed border-white/10 rounded-xl h-64 flex flex-col items-center justify-center relative overflow-hidden group hover:border-accent/50 transition-colors ${!preview ? 'bg-white/5' : ''}`}>
                                        {preview ? (
                                            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="text-center text-slate-500">
                                                <HiUpload className="w-10 h-10 mx-auto mb-2" />
                                                <p className="text-sm">Click to upload</p>
                                                <p className="text-xs text-slate-600 mt-1">PNG, JPG up to 5MB</p>
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onChange={handleFileChange}
                                        />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                            <span className="text-white text-sm font-medium">Change Image</span>
                                        </div>
                                    </div>

                                    <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                                        <h4 className="text-sm font-bold text-white mb-2">Instructor Info</h4>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-white font-bold">
                                                {user?.name?.[0] || 'A'}
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-white">{user?.name || 'Admin'}</p>
                                                <p className="text-xs text-slate-400">Course Author</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary px-6 py-2">
                                    {modalMode === 'create' ? 'Create Course' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CourseManagement;
