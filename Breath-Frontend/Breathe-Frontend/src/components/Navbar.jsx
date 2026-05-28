import React from 'react';

export default function Navbar({ user, setMobileMenuOpen }) {
    return (
        <nav className="bg-gray-900 border-b border-gray-800 px-4 md:px-6 py-4">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <button
                        className="md:hidden text-gray-400 hover:text-white text-2xl cursor-pointer focus:outline-none"
                        onClick={() => setMobileMenuOpen(prev => !prev)}
                    >
                        ☰
                    </button>
                    <h2 className="text-xl font-semibold text-white tracking-wide">ESG Management</h2>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-gray-400 text-sm hidden sm:inline">{user?.email || 'User'}</span>
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-md shadow-blue-600/30">
                        {user?.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                </div>
            </div>
        </nav>
    );
}
