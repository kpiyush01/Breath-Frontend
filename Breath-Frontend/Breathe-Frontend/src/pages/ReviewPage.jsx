import React, { useState, useEffect } from 'react';
import api from '../api';

export default function ReviewPage() {
    const [records, setRecords] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [submittingId, setSubmittingId] = useState(null);
    const [error, setError] = useState(null);

    // Get current user email from localStorage for audit logging
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const userEmail = currentUser.email || 'reviewer@company.com';

    const fetchRecords = async () => {
        try {
            setLoading(true);
            const response = await api.get('/records', { params: { tenant_id: 1 } });
            setRecords(response.data || []);
            setError(null);
        } catch (err) {
            console.error('Error fetching records:', err);
            setError('Failed to load emission records.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, []);

    const handleApprove = async (id) => {
        try {
            setSubmittingId(id);
            // PUT /api/record/:id/approve (using our singular helper path)
            await api.put(`/record/${id}/approve`, { email: userEmail });
            
            // Update local state
            setRecords(prevRecords =>
                prevRecords.map(r => r.id === id ? { ...r, status: 'approved', approved: true } : r)
            );
        } catch (err) {
            console.error('Approval failed:', err);
            alert('Approval failed. Please try again.');
        } finally {
            setSubmittingId(null);
        }
    };

    const handleReject = async (id) => {
        try {
            setSubmittingId(id);
            // Optionally, we could set status to rejected via standard DRF viewset patch
            await api.patch(`/records/${id}/`, { status: 'rejected' });
            
            // Update local state
            setRecords(prevRecords =>
                prevRecords.map(r => r.id === id ? { ...r, status: 'rejected' } : r)
            );
        } catch (err) {
            console.error('Rejection failed:', err);
            alert('Rejection failed. Please try again.');
        } finally {
            setSubmittingId(null);
        }
    };

    const filteredRecords = records.filter(r => {
        if (filter === 'suspicious') return r.is_suspicious;
        if (filter === 'pending') return r.status === 'pending';
        if (filter === 'approved') return r.status === 'approved' || r.approved;
        return true;
    });

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'badge-pending',
            approved: 'badge-approved',
            rejected: 'badge-suspicious',
        };
        return badges[status] || 'badge-pending';
    };

    const getStatusText = (status) => {
        const texts = {
            pending: '⏳ Pending',
            approved: '✅ Approved',
            rejected: '❌ Rejected',
        };
        return texts[status] || status;
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Review Data</h1>
                <p className="text-gray-400">Review, flag, and approve normalized records from incoming CSV sources</p>
            </div>

            <div className="flex flex-wrap gap-2">
                {[
                    { id: 'all', label: 'All Records', count: records.length },
                    { id: 'pending', label: 'Pending', count: records.filter(r => r.status === 'pending').length },
                    { id: 'approved', label: 'Approved', count: records.filter(r => r.status === 'approved' || r.approved).length },
                    { id: 'suspicious', label: 'Suspicious', count: records.filter(r => r.is_suspicious).length },
                ].map((btn) => (
                    <button
                        key={btn.id}
                        onClick={() => setFilter(btn.id)}
                        className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 cursor-pointer text-sm ${
                            filter === btn.id
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                                : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white border border-gray-700/50'
                        }`}
                    >
                        {btn.label} <span className="ml-1 text-xs opacity-70">({btn.count})</span>
                    </button>
                ))}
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
                                <th className="py-4 px-6">Source</th>
                                <th className="py-4 px-6">Category</th>
                                <th className="py-4 px-6">Scope</th>
                                <th className="py-4 px-6">Normalized Value</th>
                                <th className="py-4 px-6">Original Unit</th>
                                <th className="py-4 px-6">Status</th>
                                <th className="py-4 px-6 text-center">Alerts</th>
                                <th className="py-4 px-6 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="py-12 text-center">
                                        <div className="flex justify-center items-center">
                                            <div className="loading-spinner"></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredRecords.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="py-12 text-center text-gray-500">
                                        No records found in this category
                                    </td>
                                </tr>
                            ) : (
                                filteredRecords.map((record) => (
                                    <tr key={record.id} className="border-b border-gray-800 hover:bg-gray-800/10 transition-colors text-sm">
                                        <td className="py-4 px-6">
                                            <span className="inline-block px-2.5 py-1 bg-blue-950 text-blue-400 rounded-md font-semibold text-xs border border-blue-900/50 uppercase">
                                                {record.source_type || 'Unknown'}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-white font-medium">{record.category}</td>
                                        <td className="py-4 px-6 text-gray-400 capitalize">
                                            {record.scope ? record.scope.replace('scope', 'Scope ') : '—'}
                                        </td>
                                        <td className="py-4 px-6 text-emerald-400 font-bold">
                                            {parseFloat(record.value).toLocaleString()} {record.normalized_unit}
                                        </td>
                                        <td className="py-4 px-6 text-gray-400 font-mono text-xs">{record.raw_unit}</td>
                                        <td className="py-4 px-6">
                                            <span className={`badge ${getStatusBadge(record.status)}`}>
                                                {getStatusText(record.status)}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            {record.is_suspicious ? (
                                                <span className="badge badge-suspicious animate-pulse">⚠️ Suspicious</span>
                                            ) : (
                                                <span className="text-gray-600">—</span>
                                            )}
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex justify-center gap-2">
                                                {record.status === 'pending' ? (
                                                    <>
                                                        <button
                                                            onClick={() => handleApprove(record.id)}
                                                            disabled={submittingId !== null}
                                                            className="btn-success text-xs py-1.5 px-3 cursor-pointer disabled:opacity-50"
                                                        >
                                                            {submittingId === record.id ? '...' : 'Approve'}
                                                        </button>
                                                        <button
                                                            onClick={() => handleReject(record.id)}
                                                            disabled={submittingId !== null}
                                                            className="btn-danger text-xs py-1.5 px-3 cursor-pointer disabled:opacity-50"
                                                        >
                                                            {submittingId === record.id ? '...' : 'Reject'}
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="text-gray-500 text-xs">—</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card p-6">
                    <p className="text-gray-400 text-sm mb-1">Total ESG Records</p>
                    <p className="text-3xl font-bold text-white">{records.length}</p>
                </div>
                <div className="card p-6">
                    <p className="text-gray-400 text-sm mb-1">Pending Approval</p>
                    <p className="text-3xl font-bold text-yellow-400">
                        {records.filter(r => r.status === 'pending').length}
                    </p>
                </div>
                <div className="card p-6">
                    <p className="text-gray-400 text-sm mb-1">Suspicious Spikes</p>
                    <p className="text-3xl font-bold text-red-400">
                        {records.filter(r => r.is_suspicious).length}
                    </p>
                </div>
            </div>
        </div>
    );
}
