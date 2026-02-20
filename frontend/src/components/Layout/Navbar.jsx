import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { HiBell, HiSearch, HiUserCircle, HiAcademicCap, HiCollection } from 'react-icons/hi';

const Navbar = ({ setSidebarOpen }) => {
    const { user } = useAuth();
    const [notifications, setNotifications] = React.useState([]);
    const [unreadCount, setUnreadCount] = React.useState(0);
    const [showDropdown, setShowDropdown] = React.useState(false);

    // Search State
    const [searchQuery, setSearchQuery] = React.useState('');
    const [searchResults, setSearchResults] = React.useState([]);
    const [showSearch, setShowSearch] = React.useState(false);
    const searchRef = React.useRef(null);

    React.useEffect(() => {
        fetchNotifications();
        // Poll every minute
        const interval = setInterval(fetchNotifications, 60000);

        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSearch(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            clearInterval(interval);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await import('../../api/services').then(m => m.adminService.getNotifications());
            setNotifications(res.data);
            setUnreadCount(res.unread);
        } catch (err) {
            console.error('Failed to fetch notifications');
        }
    };

    // Debounced Search
    React.useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.length >= 2) {
                performSearch(searchQuery);
            } else {
                setSearchResults([]);
                setShowSearch(false);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    const performSearch = async (query) => {
        try {
            const { adminService } = await import('../../api/services');
            const res = await adminService.globalSearch(query);
            setSearchResults(res.results);
            setShowSearch(true);
        } catch (err) { }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && searchQuery.length >= 2) {
            performSearch(searchQuery);
        }
    };

    const handleMarkRead = async (id) => {
        try {
            const { adminService } = await import('../../api/services');
            await adminService.markRead(id);
            fetchNotifications();
        } catch (err) { }
    };

    const handleMarkAllRead = async () => {
        try {
            const { adminService } = await import('../../api/services');
            await adminService.markAllRead();
            fetchNotifications();
        } catch (err) { }
    };

    const toggleDropdown = () => setShowDropdown(!showDropdown);

    return (
        <header className="h-16 md:h-20 flex items-center justify-between px-4 md:px-8 bg-transparent relative z-10 border-b border-white/5 md:border-none">

            {/* Mobile Menu Toggle */}
            <button
                onClick={() => setSidebarOpen(true)}
                className="md:hidden p-2 text-slate-400 hover:text-white mr-2"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>

            <div className="flex-1 max-w-xl relative" ref={searchRef}>
                <div className="relative group">
                    <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-accent transition-colors" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Search..."
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-2 md:py-2.5 pl-10 md:pl-12 pr-4 text-sm text-white focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                    />
                </div>

                {/* Search Results Dropdown */}
                {showSearch && searchResults.length > 0 && (
                    <div className="absolute top-12 left-0 w-full bg-slate-800 rounded-xl shadow-xl border border-white/10 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                        <div className="max-h-96 overflow-y-auto">
                            {searchResults.map((result, i) => (
                                <a
                                    href={result.type === 'user' ? `/admin/users` : result.type === 'course' ? `/admin/courses` : `/admin/modules`}
                                    key={i}
                                    className="block p-3 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center 
                                            ${result.type === 'user' ? 'bg-violet-500/20 text-violet-400' :
                                                result.type === 'course' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                            {result.type === 'user' ? <HiUserCircle /> :
                                                result.type === 'course' ? <HiAcademicCap /> : <HiCollection />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-white">{result.name || result.title}</p>
                                            <p className="text-xs text-slate-400 capitalize">{result.type} • {result.email || result.description?.substring(0, 30) || 'Module'}</p>
                                        </div>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-6 pl-8">
                {/* Notification Bell */}
                <div className="relative">
                    <button
                        onClick={toggleDropdown}
                        className="relative p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-full transition-all"
                    >
                        <HiBell className="w-6 h-6" />
                        {unreadCount > 0 && (
                            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-primary animate-pulse"></span>
                        )}
                    </button>

                    {/* Dropdown */}
                    {showDropdown && (
                        <div className="absolute right-0 mt-2 w-80 bg-slate-800 rounded-xl shadow-xl border border-white/10 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                            <div className="p-3 border-b border-white/5 flex justify-between items-center bg-slate-900/50">
                                <h3 className="font-bold text-white text-sm">Notifications</h3>
                                {unreadCount > 0 && (
                                    <button onClick={handleMarkAllRead} className="text-xs text-accent hover:text-accent-hover">
                                        Mark all read
                                    </button>
                                )}
                            </div>
                            <div className="max-h-80 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-4 text-center text-slate-500 text-sm">No notifications</div>
                                ) : (
                                    notifications.map(notif => (
                                        <div
                                            key={notif.id}
                                            onClick={() => !notif.is_read && handleMarkRead(notif.id)}
                                            className={`p-3 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer ${!notif.is_read ? 'bg-white/5' : ''}`}
                                        >
                                            <div className="flex justify-between items-start mb-1">
                                                <h4 className={`text-sm font-semibold ${!notif.is_read ? 'text-white' : 'text-slate-400'}`}>
                                                    {notif.title}
                                                </h4>
                                                <span className="text-[10px] text-slate-500">{new Date(notif.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-xs text-slate-400 line-clamp-2">{notif.message}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className="p-2 text-center border-t border-white/5 bg-slate-900/50">
                                <a href="/admin/notifications" className="text-xs text-slate-400 hover:text-white block w-full">View All</a>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3 pl-6 border-l border-white/10">
                    <div className="text-right">
                        <p className="text-sm font-semibold text-white leading-none">{user?.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-tighter mt-1">{user?.email}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center border border-accent/30 overflow-hidden shadow-inner">
                        {user?.avatar ? (
                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                            <HiUserCircle className="w-7 h-7 text-accent" />
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
