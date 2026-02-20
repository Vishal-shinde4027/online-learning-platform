import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const AppLayout = () => {
    const [sidebarOpen, setSidebarOpen] = React.useState(false);

    return (
        <div className="flex h-screen overflow-hidden bg-slate-900">
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
            <div className={`flex-1 flex flex-col h-full relative overflow-y-auto custom-scrollbar transition-all duration-300 ${sidebarOpen ? 'md:pl-64' : 'md:pl-64'} pl-0 md:pl-64`}>
                <Navbar setSidebarOpen={setSidebarOpen} />
                <main className="p-4 md:p-8 pb-12 transition-all duration-300">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AppLayout;
