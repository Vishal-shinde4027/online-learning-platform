import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    HiViewGrid, HiUsers, HiAcademicCap, HiCollection,
    HiPlay, HiClipboardList, HiDocumentText, HiUserGroup,
    HiChartBar, HiCog, HiBell, HiUserCircle, HiLogout
} from 'react-icons/hi';

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const adminLinks = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: HiViewGrid },
        { name: 'Users', path: '/admin/users', icon: HiUsers },
        { name: 'Courses', path: '/admin/courses', icon: HiAcademicCap },
        { name: 'Modules', path: '/admin/modules', icon: HiCollection },
        { name: 'Lessons', path: '/admin/lessons', icon: HiPlay },
        { name: 'Assignments', path: '/admin/assignments', icon: HiClipboardList },
        { name: 'Enrollments', path: '/admin/enrollments', icon: HiUserGroup },
        { name: 'Notifications', path: '/admin/notifications', icon: HiBell },
        { name: 'Analytics', path: '/admin/analytics', icon: HiChartBar },
        { name: 'Settings', path: '/admin/settings', icon: HiCog },
    ];

    const links = adminLinks;

    return (
        <>
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden animate-in fade-in"
                />
            )}

            <aside className={`
                fixed top-0 left-0 z-40 h-screen w-64 glass border-r-0 flex flex-col p-6 overflow-hidden transition-transform duration-300 ease-in-out
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
            `}>
                <div className="mb-8 md:mb-10 pl-2 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-white tracking-wider">LearnHub</h1>
                        <p className="text-[10px] text-accent font-bold uppercase tracking-widest mt-1">
                            Admin Panel
                        </p>
                    </div>
                    {/* Close button for mobile */}
                    <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <nav className="flex-1 space-y-1 md:space-y-2 overflow-y-auto custom-scrollbar -mx-2 px-2">
                    {links.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            onClick={() => setSidebarOpen(false)} // Close sidebar on mobile nav click
                            className={({ isActive }) => `
                  flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group
                  ${isActive
                                    ? 'bg-accent text-white shadow-lg shadow-accent/20'
                                    : 'text-slate-400 hover:bg-white/5 hover:text-white'}
                `}
                        >
                            <link.icon className={`w-5 h-5 transition-transform group-hover:scale-110`} />
                            <span className="font-medium">{link.name}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="pt-6 border-t border-white/10 mt-auto">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all group"
                    >
                        <HiLogout className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                        <span className="font-medium">Sign Out</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
