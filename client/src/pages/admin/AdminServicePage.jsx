import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';

const SERVICE_STATUS_OPTIONS = ['Pending', 'Scheduled', 'In Progress', 'Completed', 'Cancelled'];

const normalizeServiceStatus = (status) => {
    const normalized = String(status || '').trim().toLowerCase();
    const match = SERVICE_STATUS_OPTIONS.find((item) => item.toLowerCase() === normalized);
    return match || 'Pending';
};

const parseErrorResponse = async (res, fallback) => {
    try {
        const data = await res.json();
        return data?.message || fallback;
    } catch {
        return fallback;
    }
};

const AdminServicePage = () => {
    const [requests, setRequests] = useState([]);
    const [selectedRequests, setSelectedRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionLoading, setActionLoading] = useState({});
    const [bulkDeleting, setBulkDeleting] = useState(false);

    useEffect(() => {
        fetchRequests();
    }, []);

    useEffect(() => {
        setSelectedRequests((prev) =>
            prev.filter((id) => requests.some((req) => req._id === id))
        );
    }, [requests]);

    const getAuthHeaders = () => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        if (!userInfo?.token) {
            throw new Error('Admin login required. Please login again.');
        }

        return {
            Authorization: `Bearer ${userInfo.token}`
        };
    };

    const fetchRequests = async () => {
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/services', {
                headers: getAuthHeaders()
            });

            if (!res.ok) {
                throw new Error(await parseErrorResponse(res, 'Failed to load service requests'));
            }

            const data = await res.json();
            const normalized = (Array.isArray(data) ? data : [])
                .map((request) => ({
                    ...request,
                    status: normalizeServiceStatus(request.status)
                }))
                .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

            setRequests(normalized);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Unable to load service requests');
        } finally {
            setLoading(false);
        }
    };

    const setRowBusy = (key, value) => {
        setActionLoading((prev) => ({ ...prev, [key]: value }));
    };

    const handleStatusChange = async (id, newStatus) => {
        const key = `${id}-status`;
        setRowBusy(key, true);

        try {
            const res = await fetch(`/api/services/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (!res.ok) {
                throw new Error(await parseErrorResponse(res, 'Failed to update status'));
            }

            setRequests((prev) =>
                prev.map((request) =>
                    request._id === id ? { ...request, status: normalizeServiceStatus(newStatus) } : request
                )
            );
        } catch (err) {
            console.error(err);
            alert(err.message || 'Failed to update status');
        } finally {
            setRowBusy(key, false);
        }
    };

    const formatPreferredTime = (timeValue) => {
        if (!timeValue || typeof timeValue !== 'string') return 'N/A';
        const [hoursRaw, minutesRaw] = timeValue.split(':');
        const hours = Number(hoursRaw);
        const minutes = Number(minutesRaw);

        if (Number.isNaN(hours) || Number.isNaN(minutes)) {
            return timeValue;
        }

        return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit'
        });
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedRequests(requests.map((req) => req._id));
            return;
        }

        setSelectedRequests([]);
    };

    const handleSelectItem = (id) => {
        setSelectedRequests((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this service request?')) return;

        const key = `${id}-delete`;
        setRowBusy(key, true);

        try {
            const res = await fetch(`/api/services/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });

            if (!res.ok) {
                throw new Error(await parseErrorResponse(res, 'Failed to remove service request'));
            }

            setRequests((prev) => prev.filter((request) => request._id !== id));
            setSelectedRequests((prev) => prev.filter((item) => item !== id));
        } catch (err) {
            console.error(err);
            alert(err.message || 'Network error while removing service request');
        } finally {
            setRowBusy(key, false);
        }
    };

    const handleBulkDelete = async () => {
        if (selectedRequests.length === 0) return;

        if (!window.confirm(`Are you sure you want to delete ${selectedRequests.length} selected requests?`)) {
            return;
        }

        setBulkDeleting(true);

        try {
            let successCount = 0;
            let failCount = 0;
            const deletedIds = [];

            for (const id of selectedRequests) {
                const res = await fetch(`/api/services/${id}`, {
                    method: 'DELETE',
                    headers: getAuthHeaders()
                });

                if (res.ok) {
                    successCount += 1;
                    deletedIds.push(id);
                    continue;
                }

                failCount += 1;
                console.error(`Delete failed for ${id}:`, await parseErrorResponse(res, 'Failed'));
            }

            if (deletedIds.length > 0) {
                setRequests((prev) => prev.filter((request) => !deletedIds.includes(request._id)));
            }

            setSelectedRequests((prev) => prev.filter((id) => !deletedIds.includes(id)));

            alert(
                `Deletion Summary:\n- Success: ${successCount}\n- Failed: ${failCount}${
                    failCount > 0 ? '\nSome items could not be deleted.' : ''
                }`
            );
        } catch (err) {
            console.error(err);
            alert(err.message || 'Error while removing selected service requests');
        } finally {
            setBulkDeleting(false);
        }
    };

    if (loading) return <div style={{ color: '#fff', padding: '2rem' }}>Loading Requests...</div>;

    const pendingCount = requests.filter((request) => normalizeServiceStatus(request.status) === 'Pending').length;
    const completedCount = requests.filter((request) => normalizeServiceStatus(request.status) === 'Completed').length;

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '600', marginBottom: '1.5rem' }}>Service Requests</h1>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div style={{ background: '#111315', padding: '16px 24px', borderRadius: '12px', border: '1px solid #2d3035', color: '#e0e0e0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                            <span style={{ color: '#9ca3af', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>Total Requests</span>
                            <span style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '1.5rem', fontFamily: 'var(--font-heading)' }}>{requests.length}</span>
                        </div>
                        <div style={{ background: '#111315', padding: '16px 24px', borderRadius: '12px', border: '1px solid #2d3035', color: '#e0e0e0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                            <span style={{ color: '#9ca3af', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>Pending</span>
                            <span style={{ fontWeight: '800', color: '#fbbf24', fontSize: '1.5rem', fontFamily: 'var(--font-heading)' }}>{pendingCount}</span>
                        </div>
                        <div style={{ background: '#111315', padding: '16px 24px', borderRadius: '12px', border: '1px solid #2d3035', color: '#e0e0e0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                            <span style={{ color: '#9ca3af', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>Completed</span>
                            <span style={{ fontWeight: '800', color: '#10b981', fontSize: '1.5rem', fontFamily: 'var(--font-heading)' }}>{completedCount}</span>
                        </div>
                    </div>
                    {selectedRequests.length > 0 && (
                        <button
                            onClick={handleBulkDelete}
                            disabled={bulkDeleting}
                            style={{
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                padding: '10px 20px',
                                fontWeight: '600',
                                borderRadius: '8px',
                                cursor: bulkDeleting ? 'not-allowed' : 'pointer',
                                opacity: bulkDeleting ? 0.7 : 1,
                                fontSize: '0.875rem'
                            }}>
                            {bulkDeleting ? 'Deleting...' : `Delete Selected (${selectedRequests.length})`}
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div style={{ marginBottom: '1rem', padding: '0.9rem 1rem', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.08)', color: '#fca5a5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                    <span>{error}</span>
                    <button
                        onClick={fetchRequests}
                        style={{ background: 'transparent', border: '1px solid rgba(252, 165, 165, 0.5)', color: '#fca5a5', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer' }}
                    >
                        Retry
                    </button>
                </div>
            )}

            <div className="table-responsive" style={{ background: '#111315', borderRadius: '8px', border: '1px solid #2d3035' }}>
                <table id="admin-service-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#e0e0e0', fontSize: '0.875rem' }}>
                    <thead>
                        <tr style={{ background: '#1a1d21', textAlign: 'left', borderBottom: '1px solid #2d3035' }}>
                            <th style={{ padding: '1rem', width: '40px' }}>
                                <input
                                    type="checkbox"
                                    onChange={handleSelectAll}
                                    checked={requests.length > 0 && selectedRequests.length === requests.length}
                                    style={{ cursor: 'pointer' }}
                                />
                            </th>
                            <th style={{ padding: '1rem', color: '#9ca3af' }}>DATE</th>
                            <th style={{ padding: '1rem', color: '#9ca3af' }}>SCHEDULE</th>
                            <th style={{ padding: '1rem', color: '#9ca3af' }}>USER</th>
                            <th style={{ padding: '1rem', color: '#9ca3af' }}>TYPE</th>
                            <th style={{ padding: '1rem', color: '#9ca3af' }}>DESCRIPTION</th>
                            <th style={{ padding: '1rem', color: '#9ca3af' }}>PHONE</th>
                            <th style={{ padding: '1rem', color: '#9ca3af' }}>STATUS</th>
                            <th style={{ padding: '1rem', color: '#9ca3af' }}>ACTION</th>
                        </tr>
                    </thead>
                    <tbody>
                        {requests.length === 0 && (
                            <tr>
                                <td colSpan="9" style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                                    No service requests found.
                                </td>
                            </tr>
                        )}

                        {requests.map((req) => {
                            const normalizedStatus = normalizeServiceStatus(req.status);
                            const rowBusy = Boolean(actionLoading[`${req._id}-status`] || actionLoading[`${req._id}-delete`] || bulkDeleting);

                            return (
                                <tr key={req._id} style={{
                                    borderBottom: '1px solid #2d3035',
                                    background: selectedRequests.includes(req._id) ? 'rgba(99, 102, 241, 0.05)' : 'transparent'
                                }}>
                                    <td style={{ padding: '1rem' }}>
                                        <input
                                            type="checkbox"
                                            checked={selectedRequests.includes(req._id)}
                                            onChange={() => handleSelectItem(req._id)}
                                            style={{ cursor: 'pointer' }}
                                        />
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div>{req.preferredDate ? new Date(req.preferredDate).toLocaleDateString() : 'N/A'}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{formatPreferredTime(req.preferredTime)}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{req.user?.name || 'N/A'}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{ background: '#333', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>
                                            {req.type || 'N/A'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', maxWidth: '300px' }}>
                                        <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {req.description || 'N/A'}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{req.phone || 'N/A'}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            color: normalizedStatus === 'Completed' ? '#10b981' : normalizedStatus === 'Pending' ? '#fbbf24' : '#60a5fa',
                                            fontWeight: 'bold'
                                        }}>
                                            {normalizedStatus}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                            <select
                                                value={normalizedStatus}
                                                disabled={rowBusy}
                                                onChange={(e) => handleStatusChange(req._id, e.target.value)}
                                                style={{ background: '#000', color: '#fff', border: '1px solid #333', padding: '4px', borderRadius: '4px' }}
                                            >
                                                {SERVICE_STATUS_OPTIONS.map((status) => (
                                                    <option key={status} value={status}>{status}</option>
                                                ))}
                                            </select>
                                            <button
                                                onClick={() => handleDelete(req._id)}
                                                disabled={rowBusy}
                                                className="action-icon-btn delete"
                                                title="Delete Request"
                                                style={{ opacity: rowBusy ? 0.6 : 1, cursor: rowBusy ? 'not-allowed' : 'pointer' }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminServicePage;
