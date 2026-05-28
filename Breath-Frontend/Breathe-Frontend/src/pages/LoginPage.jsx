import React, { useState } from 'react';

export default function LoginPage({ setUser }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Simulate login delay
        setTimeout(() => {
            if (email && password) {
                setUser({ email, token: 'fake-token' });
            }
            setLoading(false);
        }, 800);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center px-4">
            <div className="w-full max-w-md">
                <div className="bg-gray-800 rounded-lg shadow-2xl border border-gray-700 p-8">
                    <div className="text-center mb-8">
                        <h1 className="text-4xl font-bold text-blue-400 mb-2">ESG</h1>
                        <p className="text-gray-400">Environmental, Social & Governance Dashboard</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field"
                                placeholder="you@example.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {loading ? (
                                <>
                                    <span className="loading-spinner"></span>
                                    <span>Logging in...</span>
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    <div className="mt-6 p-4 bg-gray-700 rounded-lg">
                        <p className="text-gray-300 text-sm mb-2">Demo Credentials:</p>
                        <p className="text-gray-400 text-xs">Email: demo@example.com</p>
                        <p className="text-gray-400 text-xs">Password: any password</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
