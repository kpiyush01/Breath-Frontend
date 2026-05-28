import React, { useState, useEffect } from 'react';
import api from '../api';

export default function AuditLogPage() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const response = await api.get('/audit-logs', { params: { tenant_id: 1 } });
            setLogs(response.data || []);
            setError(null);
        } catch (err) {
            console.error('Error fetching audit logs:', err);
            setError('Failed to load audit logs.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const getStatusBadge = (action) => {
        const badges = {
            created: 'badge-pending',
            approved: 'badge-approved',
            rejected: 'badge-suspicious',
        };
        return badges[action] || 'badge-approved';
    };

    const getStatusIcon = (action) => {
        const icons = {
            created: '📤',
            approved: '✅',
            rejected: '❌',
        };
        return icons[action] || '•';
    };

    const getDetailsText = (log) => {
        const details = log.details || {};
        if (log.action === 'created') {
            const fileName = details.file_name ? `File: ${details.file_name}` : 'Manual Entry';
            const valueStr = details.original_value ? `(Original: ${details.original_value} ${details.original_unit})` : '';
            return `Emissions record ingested. ${fileName} ${valueStr}`;
        }
        if (log.action === 'approved') {
            return `Record approved by ${details.approved_by || 'system'}`;
        }
        if (log.action === 'rejected') {
            return `Record rejected`;
        }
        return JSON.stringify(details) !== '{}' ? JSON.stringify(details) : 'Action processed';
    };

    const getUserText = (log) => {
        const details = log.details || {};
        if (log.action === 'approved') {
            return details.approved_by || 'system';
        }
        if (log.action === 'created' && details.source) {
            return `uploader (${details.source})`;
        }
        return 'system';
    };

    const filteredLogs = logs.filter(log => {
        const matchesFilter = filter === 'all' || log.action === filter;
        const detailsText = getDetailsText(log).toLowerCase();
        const userText = getUserText(log).toLowerCase();
        const matchesSearch =
            log.id.toString().includes(searchTerm.toLowerCase()) ||
            log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
            detailsText.includes(searchTerm.toLowerCase()) ||
            userText.includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const exportToCSV = () => {
        if (filteredLogs.length === 0) return;
        
        const headers = ['Log ID', 'Record ID', 'Action', 'Details', 'User', 'Timestamp'];
        const rows = filteredLogs.map(log => [
            `LOG-${log.id}`,
            log.record,
            log.action,
            getDetailsText(log),
            getUserText(log),
            new Date(log.timestamp).toLocaleString()
        ]);

        const csvContent = "data:text/csv;charset=utf-8," 
            + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `esg_audit_logs_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Audit Log</h1>
                <p className="text-gray-400">Track all data ingestion, value normalization, and manual approvals</p>
            </div>

            <div className="card p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">Search</label>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search logs..."
                            className="input-field"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">Filter</label>
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="input-field cursor-pointer"
                        >
                            <option value="all">All Activities</option>
                            <option value="created">Ingestion (Created)</option>
                            <option value="approved">Approvals (Approved)</option>
                            <option value="rejected">Rejections (Rejected)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">Results</label>
                        <div className="flex items-center justify-center h-11 bg-gray-800/80 border border-gray-700/50 rounded-lg text-white font-semibold text-sm">
                            {filteredLogs.length} matching logs
                        </div>
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">Export</label>
                        <button 
                            onClick={exportToCSV}
                            disabled={filteredLogs.length === 0}
                            className="w-full btn-secondary text-sm h-11 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            📥 Export CSV
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-red-950/40 border border-red-500/20 text-red-400 rounded-lg text-sm">
                    ⚠️ {error}
                </div>
            )}

            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-800 bg-gray-900/40 text-gray-400 text-sm font-semibold">
                                <th className="py-4 px-6">Log ID</th>
                                <th className="py-4 px-6">Record ID</th>
                                <th className="py-4 px-6">Action</th>
                                <th className="py-4 px-6">Details</th>
                                <th className="py-4 px-6">Actor</th>
                                <th className="py-4 px-6">Timestamp</th>
                                <th className="py-4 px-6 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center">
                                        <div className="flex justify-center items-center">
                                            <div className="loading-spinner"></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredLogs.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center text-gray-500">
                                        No audit entries match search parameters
                                    </td>
                                </tr>
                            ) : (
                                filteredLogs.map((log) => (
                                    <tr key={log.id} className="border-b border-gray-800 hover:bg-gray-800/10 transition-colors text-sm">
                                        <td className="py-4 px-6 font-mono text-blue-400 text-xs">
                                            LOG-{log.id.toString().padStart(3, '0')}
                                        </td>
                                        <td className="py-4 px-6 font-mono text-gray-300 text-xs">
                                            REC-{log.record.toString().padStart(4, '0')}
                                        </td>
                                        <td className="py-4 px-6 text-white font-semibold capitalize">{log.action}</td>
                                        <td className="py-4 px-6 text-gray-300">{getDetailsText(log)}</td>
                                        <td className="py-4 px-6">
                                            {getUserText(log) === 'system' ? (
                                                <span className="badge bg-gray-800 text-gray-400 border border-gray-700/50 normal-case py-0.5 px-2">🤖 System</span>
                                            ) : (
                                                <span className="text-gray-400 font-medium text-xs">{getUserText(log)}</span>
                                            )}
                                        </td>
                                        <td className="py-4 px-6 text-gray-400 text-xs whitespace-nowrap">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <span className={`badge ${getStatusBadge(log.action)}`}>
                                                {getStatusIcon(log.action)} {log.action === 'created' ? 'Ingested' : log.action}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
