import React, { useState } from 'react';
import api from '../api';

export default function UploadPage() {
    const [uploads, setUploads] = useState({
        sap: null,
        utility: null,
        travel: null,
    });

    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState(null);
    const [statusType, setStatusType] = useState('info'); // 'info', 'success', 'error'
    const [parseErrors, setParseErrors] = useState([]);

    const uploadCards = [
        {
            id: 'sap',
            title: 'SAP Upload',
            description: 'Upload SAP operational emissions CSV data',
            icon: '💼',
            color: 'blue',
        },
        {
            id: 'utility',
            title: 'Utility Upload',
            description: 'Upload electricity and fuel utility CSV consumption logs',
            icon: '⚡',
            color: 'green',
        },
        {
            id: 'travel',
            title: 'Travel Upload',
            description: 'Upload business transportation and travel mileage CSV logs',
            icon: '✈️',
            color: 'purple',
        },
    ];

    const handleFileChange = (e, type) => {
        const file = e.target.files[0];
        if (file) {
            setUploads({ ...uploads, [type]: file });
            setStatusMessage(null);
            setParseErrors([]);
        }
    };

    const handleUpload = async (type) => {
        if (!uploads[type]) return;

        setLoading(true);
        setStatusMessage(`Processing and uploading ${uploads[type].name}...`);
        setStatusType('info');
        setParseErrors([]);

        const formData = new FormData();
        formData.append('file', uploads[type]);
        formData.append('tenant_id', 1); // Seeded tenant ID is 1

        try {
            const response = await api.post(`/upload/${type}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            const data = response.data;
            setStatusType('success');
            setStatusMessage(data.message || `Successfully uploaded file.`);
            
            if (data.errors && data.errors.length > 0) {
                setParseErrors(data.errors);
            }

            const newFile = {
                id: Date.now(),
                name: uploads[type].name,
                type,
                size: (uploads[type].size / 1024).toFixed(2),
                uploadedAt: new Date().toLocaleTimeString(),
                status: 'completed',
                recordsCreated: data.records_created || 0,
            };

            setUploadedFiles([newFile, ...uploadedFiles]);
            setUploads({ ...uploads, [type]: null });

            // Reset file input
            const fileInput = document.getElementById(`file-input-${type}`);
            if (fileInput) fileInput.value = '';

        } catch (err) {
            console.error('Upload error:', err);
            setStatusType('error');
            const errDetail = err.response?.data?.error || err.message;
            const subErrors = err.response?.data?.errors || [];
            
            setStatusMessage(`Failed to process upload: ${errDetail}`);
            if (subErrors.length > 0) {
                setParseErrors(subErrors);
            }
        } finally {
            setLoading(false);
        }
    };

    const getCardGradient = (color) => {
        const gradients = {
            blue: 'from-blue-500 to-blue-600',
            green: 'from-green-500 to-green-600',
            purple: 'from-purple-500 to-purple-600',
        };
        return gradients[color] || gradients.blue;
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Upload Data</h1>
                <p className="text-gray-400">Accepts CSV uploads and automatically normalizes values (liters, kWh, km)</p>
            </div>

            <div className="card p-4 bg-blue-950/20 border border-blue-500/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h4 className="text-white font-semibold text-sm">Need sample data to test?</h4>
                    <p className="text-gray-400 text-xs mt-1">Download pre-formatted CSV samples with various scopes and values, including suspicious thresholds.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <a href="/samples/sap_sample.csv" download className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-blue-400 font-semibold rounded text-xs transition-colors flex items-center gap-1">
                        📥 SAP Sample
                    </a>
                    <a href="/samples/utility_sample.csv" download className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-emerald-400 font-semibold rounded text-xs transition-colors flex items-center gap-1">
                        📥 Utility Sample
                    </a>
                    <a href="/samples/travel_sample.csv" download className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-purple-400 font-semibold rounded text-xs transition-colors flex items-center gap-1">
                        📥 Travel Sample
                    </a>
                </div>
            </div>

            {statusMessage && (
                <div className={`p-4 rounded-lg border text-sm transition-all duration-200 ${
                    statusType === 'success' 
                        ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400' 
                        : statusType === 'error'
                        ? 'bg-red-950/40 border-red-500/20 text-red-400'
                        : 'bg-blue-950/40 border-blue-500/20 text-blue-400'
                }`}>
                    <div className="flex items-center gap-2">
                        {statusType === 'success' ? '✅' : statusType === 'error' ? '❌' : '⏳'}
                        <span>{statusMessage}</span>
                    </div>
                    {parseErrors.length > 0 && (
                        <div className="mt-3 pl-6 border-l-2 border-gray-700/50 space-y-1">
                            <p className="text-gray-400 text-xs font-semibold">Row Alerts:</p>
                            <ul className="list-disc pl-4 text-xs text-gray-400 space-y-0.5 max-h-32 overflow-y-auto">
                                {parseErrors.map((err, idx) => (
                                    <li key={idx}>{err}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {uploadCards.map((card) => (
                    <div key={card.id} className="card p-6 hover:shadow-2xl flex flex-col justify-between">
                        <div>
                            <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getCardGradient(card.color)} flex items-center justify-center text-2xl mb-4`}>
                                {card.icon}
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">{card.title}</h3>
                            <p className="text-gray-400 text-sm mb-6">{card.description}</p>
                        </div>

                        <div>
                            <input
                                id={`file-input-${card.id}`}
                                type="file"
                                onChange={(e) => handleFileChange(e, card.id)}
                                className="hidden"
                                accept=".csv"
                            />

                            <div className="space-y-3">
                                <button
                                    onClick={() => document.getElementById(`file-input-${card.id}`).click()}
                                    className="w-full px-4 py-2 border-2 border-dashed border-gray-600 text-gray-300 rounded-lg hover:border-blue-500 hover:text-blue-400 transition-colors cursor-pointer text-sm truncate"
                                    disabled={loading}
                                >
                                    {uploads[card.id] ? uploads[card.id].name : '📁 Choose CSV File'}
                                </button>

                                <button
                                    onClick={() => handleUpload(card.id)}
                                    disabled={!uploads[card.id] || loading}
                                    className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer text-sm"
                                >
                                    {loading ? (
                                        <>
                                            <span className="loading-spinner"></span>
                                            <span>Processing...</span>
                                        </>
                                    ) : (
                                        '📤 Upload and Normalize'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {uploadedFiles.length > 0 && (
                <div className="card p-6">
                    <h2 className="text-xl font-bold text-white mb-4">Upload History</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-800 text-gray-400 text-sm font-semibold">
                                    <th className="py-3 px-4">File Name</th>
                                    <th className="py-3 px-4">Type</th>
                                    <th className="py-3 px-4">Size</th>
                                    <th className="py-3 px-4">Records Parsed</th>
                                    <th className="py-3 px-4">Uploaded At</th>
                                    <th className="py-3 px-4 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {uploadedFiles.map((file) => (
                                    <tr key={file.id} className="border-b border-gray-800 hover:bg-gray-800/20 text-sm transition-colors">
                                        <td className="py-3 px-4 text-white font-medium">{file.name}</td>
                                        <td className="py-3 px-4">
                                            <span className="badge badge-approved capitalize">{file.type}</span>
                                        </td>
                                        <td className="py-3 px-4 text-gray-400">{file.size} KB</td>
                                        <td className="py-3 px-4 text-emerald-400 font-bold">+{file.recordsCreated}</td>
                                        <td className="py-3 px-4 text-gray-400">{file.uploadedAt}</td>
                                        <td className="py-3 px-4 text-right">
                                            <span className="badge badge-approved">✅ Processed</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
