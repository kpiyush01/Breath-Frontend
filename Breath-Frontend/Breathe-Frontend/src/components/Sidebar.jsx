import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

export default function Sidebar({ setUser, mobileMenuOpen, setMobileMenuOpen }) {
    const navigate = useNavigate();
    const menuItems = [
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/upload', label: 'Upload Data', icon: '📤' },
        { path: '/review', label: 'Review', icon: '✅' },
        { path: '/audit', label: 'Audit Log', icon: '📋' },
    ];

    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
        if (setMobileMenuOpen) setMobileMenuOpen(false);
    };

    return (
        <div className={`
            ${mobileMenuOpen ? 'flex fixed inset-y-0 left-0 z-50 w-64' : 'hidden md:flex w-64'} 
            bg-gray-900 border-r border-gray-800 flex-col h-screen
        `}>
            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-blue-500 tracking-wider">BREATHE</h1>
                    <p className="text-gray-400 text-sm mt-1">ESG Platform</p>
                </div>
                {mobileMenuOpen && (
                    <button 
                        onClick={() => setMobileMenuOpen(false)}
                        className="md:hidden text-gray-400 hover:text-white text-xl"
                    >
                        ✕
                    </button>
                )}
            </div>

            <nav className="flex-1 p-4 overflow-y-auto">
                <ul className="space-y-2">
                    {menuItems.map((item) => (
                        <li key={item.path}>
                            <NavLink
                                to={item.path}
                                onClick={() => setMobileMenuOpen && setMobileMenuOpen(false)}
                                className={({ isActive }) =>
                                    `w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center gap-3 ${
                                        isActive
                                            ? 'bg-blue-600/90 text-white shadow-lg shadow-blue-600/20'
                                            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                    }`
                                }
                            >
                                <span className="text-lg">{item.icon}</span>
                                <span className="font-medium">{item.label}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="p-4 border-t border-gray-800">
                <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2 bg-red-600/80 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors cursor-pointer"
                >
                    Logout
                </button>
            </div>
        </div>
    );
}
