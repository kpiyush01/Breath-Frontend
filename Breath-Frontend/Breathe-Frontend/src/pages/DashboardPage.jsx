import React, { useState, useEffect } from 'react';
import api from '../api';

export default function DashboardPage() {
    const [stats, setStats] = useState([
        { label: 'Total Records', value: 0, icon: '📊', color: 'blue' },
        { label: 'Approved', value: 0, icon: '✅', color: 'green' },
        { label: 'Pending', value: 0, icon: '⏳', color: 'yellow' },
        { label: 'Suspicious', value: 0, icon: '⚠️', color: 'red' },
    ]);
    const [recentLogs, setRecentLogs] = useState([]);
    const [scopeStats, setScopeStats] = useState([]);
    const [categoryStats, setCategoryStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                // Call /api/dashboard for general stats
                const dashboardRes = await api.get('/dashboard', { params: { tenant_id: 1 } });
                const dData = dashboardRes.data;

                setStats([
                    { label: 'Total Records', value: dData.total_records, icon: '📊', color: 'blue' },
                    { label: 'Approved', value: dData.approved, icon: '✅', color: 'green' },
                    { label: 'Pending', value: dData.pending, icon: '⏳', color: 'yellow' },
                    { label: 'Suspicious', value: dData.suspicious, icon: '⚠️', color: 'red' },
                ]);

                setScopeStats(dData.records_by_scope || []);
                setCategoryStats(dData.total_emissions_by_category || []);

                // Call /api/audit-logs/ for recent activities
                const logsRes = await api.get('/audit-logs', { params: { tenant_id: 1 } });
                setRecentLogs((logsRes.data || []).slice(0, 5));

                setError(null);
            } catch (err) {
                console.error('Error fetching dashboard data:', err);
                setError('Failed to load dashboard metrics. Ensure the backend is running.');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const getCardColor = (color) => {
        const colors = {
            blue: 'from-blue-500 to-blue-600',
            green: 'from-green-500 to-green-600',
            yellow: 'from-yellow-500 to-yellow-600',
            red: 'from-red-500 to-red-600',
        };
        return colors[color] || colors.blue;
    };

    if (error) {
        return (
            <div className="card p-8 text-center max-w-lg mx-auto mt-12 border border-red-500/20">
                <span className="text-4xl">⚠️</span>
                <h3 className="text-xl font-bold text-red-400 mt-4">Database Connection Offline</h3>
                <p className="text-gray-400 mt-2 text-sm">{error}</p>
                <button 
                    onClick={() => window.location.reload()} 
                    className="btn-primary mt-6 text-sm py-2 px-4 inline-block"
                >
                    Retry Connection
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
                <p className="text-gray-400">Welcome to your ESG Management Dashboard for GreenCorp Industries</p>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="loading-spinner"></div>
                </div>
            ) : (
                <>
                    {/* Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {stats.map((stat, index) => (
                            <div key={index} className="card p-6">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                                        <p className="text-3xl font-bold text-white">{stat.value}</p>
                                    </div>
                                    <span className="text-4xl">{stat.icon}</span>
                                </div>
                                <div className={`mt-4 h-1 w-full bg-gradient-to-r ${getCardColor(stat.color)} rounded`}></div>
                            </div>
                        ))}
                    </div>

                    {/* Content Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                        {/* Recent Activity */}
                        <div className="card p-6">
                            <h2 className="text-xl font-bold text-white mb-4">Recent Activity</h2>
                            {recentLogs.length === 0 ? (
                                <p className="text-gray-500 text-sm py-4">No recent activity. Upload files to get started.</p>
                            ) : (
                                <div className="space-y-3">
                                    {recentLogs.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-3 bg-gray-800/50 border border-gray-700/50 rounded-lg">
                                            <div className="min-w-0 flex-1 pr-4">
                                                <p className="text-white text-sm font-medium truncate capitalize">
                                                    Record #{item.record} - {item.action}
                                                </p>
                                                <p className="text-gray-400 text-xs truncate">
                                                    {item.details?.file_name ? `Uploaded ${item.details.file_name}` : `System event logged`}
                                                </p>
                                            </div>
                                            <div className="text-right whitespace-nowrap">
                                                <span className="text-gray-400 text-xs block">
                                                    {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                </span>
                                                <span className={`badge mt-1 text-[10px] ${item.action === 'approved' ? 'badge-approved' : 'badge-pending'}`}>
                                                    {item.action}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Emissions breakdown */}
                        <div className="card p-6">
                            <h2 className="text-xl font-bold text-white mb-4">Emissions Overview</h2>
                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-400 mb-2">Scope Breakdown</h3>
                                    <div className="space-y-2">
                                        {scopeStats.length === 0 ? (
                                            <p className="text-gray-500 text-xs">No emissions data recorded.</p>
                                        ) : (
                                            scopeStats.map((item, idx) => {
                                                const scopeName = item.scope === 'scope1' ? 'Scope 1 (Direct)' : item.scope === 'scope2' ? 'Scope 2 (Indirect)' : 'Scope 3 (Value Chain)';
                                                const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-violet-500'];
                                                const total = scopeStats.reduce((acc, curr) => acc + curr.count, 0);
                                                const percent = ((item.count / total) * 100).toFixed(1);
                                                return (
                                                    <div key={idx}>
                                                        <div className="flex justify-between text-xs mb-1">
                                                            <span className="text-gray-300">{scopeName}</span>
                                                            <span className="text-white font-bold">{item.count} records ({percent}%)</span>
                                                        </div>
                                                        <div className="w-full bg-gray-800 rounded-full h-1.5">
                                                            <div className={`${colors[idx % colors.length]} h-1.5 rounded-full`} style={{ width: `${percent}%` }}></div>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>

                                <div className="pt-2">
                                    <h3 className="text-sm font-semibold text-gray-400 mb-2">Top Emission Categories</h3>
                                    <div className="space-y-2">
                                        {categoryStats.length === 0 ? (
                                            <p className="text-gray-500 text-xs">No categories to display.</p>
                                        ) : (
                                            categoryStats.map((item, idx) => (
                                                <div key={idx} className="flex justify-between items-center text-xs p-2 bg-gray-800/30 rounded border border-gray-700/30">
                                                    <span className="text-gray-300 font-medium truncate max-w-xs">{item.category}</span>
                                                    <span className="text-blue-400 font-bold text-right ml-4">
                                                        {parseFloat(item.total).toLocaleString()} value
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
