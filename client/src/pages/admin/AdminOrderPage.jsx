import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Trash2 } from 'lucide-react';
import * as api from '../../api';

const ORDER_STATUS_OPTIONS = ['pending', 'shipped', 'delivered', 'cancel-pending', 'cancelled', 'return-pending', 'returned'];

const normalizeOrderStatus = (status) => {
    const value = String(status || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-');

    if (ORDER_STATUS_OPTIONS.includes(value)) return value;
    if (value === 'cancelrequested') return 'cancel-pending';
    if (value === 'returnrequested') return 'return-pending';
    return 'pending';
};

const getOrderStatusLabel = (status) => {
    const normalized = normalizeOrderStatus(status);
    if (normalized === 'cancel-pending') return 'CANCEL REQ';
    if (normalized === 'return-pending') return 'RETURN REQ';
    return normalized.toUpperCase();
};

const getDayStart = (dateValue) => {
    const date = new Date(dateValue);
    date.setHours(0, 0, 0, 0);
    return date;
};

const getDayEnd = (dateValue) => {
    const date = new Date(dateValue);
    date.setHours(23, 59, 59, 999);
    return date;
};

const AdminOrderPage = () => {
    const [orders, setOrders] = useState([]);
    const [selectedOrders, setSelectedOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [rowBusy, setRowBusy] = useState({});
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [dateSort, setDateSort] = useState('newest');

    useEffect(() => {
        fetchOrders();
    }, []);

    useEffect(() => {
        setSelectedOrders((prev) =>
            prev.filter((id) => orders.some((order) => order._id === id))
        );
    }, [orders]);

    const categoryOptions = useMemo(() => {
        const categories = new Set();

        orders.forEach((order) => {
            (order.orderItems || []).forEach((item) => {
                const productCategory = item?.product?.category;
                if (productCategory) categories.add(String(productCategory));
            });
        });

        return Array.from(categories).sort((a, b) => a.localeCompare(b));
    }, [orders]);

    const filteredOrders = useMemo(() => {
        const filtered = orders.filter((order) => {
            const orderDate = order.createdAt ? new Date(order.createdAt) : null;
            const matchesFromDate = dateFrom ? (orderDate && orderDate >= getDayStart(dateFrom)) : true;
            const matchesToDate = dateTo ? (orderDate && orderDate <= getDayEnd(dateTo)) : true;
            const matchesCategory = categoryFilter === 'all'
                ? true
                : (order.orderItems || []).some((item) =>
                    String(item?.product?.category || '').toLowerCase() === categoryFilter.toLowerCase()
                );

            return matchesFromDate && matchesToDate && matchesCategory;
        });

        return filtered.sort((a, b) => {
            const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return dateSort === 'oldest' ? aTime - bTime : bTime - aTime;
        });
    }, [orders, dateFrom, dateTo, categoryFilter, dateSort]);

    const fetchOrders = async () => {
        try {
            const { data } = await api.fetchOrders();
            const normalizedOrders = (Array.isArray(data) ? data : []).map((order) => {
                const normalizedStatus = normalizeOrderStatus(order.status);
                const isDelivered = normalizedStatus === 'delivered' ? true : Boolean(order.isDelivered);

                return {
                    ...order,
                    status: normalizedStatus,
                    isDelivered,
                    deliveredAt: isDelivered ? order.deliveredAt : null
                };
            });
            setOrders(normalizedOrders);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const setBusy = (key, value) => {
        setRowBusy((prev) => ({ ...prev, [key]: value }));
    };

    const handleStatusChange = async (id, newStatus) => {
        const normalizedStatus = normalizeOrderStatus(newStatus);
        const busyKey = `${id}-status`;
        setBusy(busyKey, true);

        try {
            // Optimistic update for immediate feedback
            setOrders((prevOrders) =>
                prevOrders.map((order) => {
                    if (order._id !== id) return order;

                    const isNowDelivered = normalizedStatus === 'delivered';
                    const isCOD = order.paymentMethod === 'COD' || order.paymentMethod === 'Cash On Delivery';
                    return {
                        ...order,
                        status: normalizedStatus,
                        isDelivered: isNowDelivered,
                        deliveredAt: isNowDelivered ? (order.deliveredAt || Date.now()) : null,
                        isPaid: isNowDelivered ? true : isCOD ? false : order.isPaid,
                        paidAt: isNowDelivered ? (order.paidAt || Date.now()) : isCOD ? null : order.paidAt
                    };
                })
            );

            await api.updateOrderStatus(id, normalizedStatus);
        } catch (err) {
            console.error(err);
            alert('Error updating status: ' + (err.response?.data?.message || err.message));
            fetchOrders(); // Revert on error
        } finally {
            setBusy(busyKey, false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this order?')) return;

        const busyKey = `${id}-delete`;
        setBusy(busyKey, true);

        try {
            await api.deleteAdminOrder(id);
            setOrders((prev) => prev.filter((order) => order._id !== id));
            setSelectedOrders((prev) => prev.filter((item) => item !== id));
        } catch (err) {
            console.error(err);
            alert(`Error: ${err.response?.data?.message || err.message}`);
        } finally {
            setBusy(busyKey, false);
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedOrders(filteredOrders.map((order) => order._id));
            return;
        }
        setSelectedOrders([]);
    };

    const handleSelectItem = (id) => {
        setSelectedOrders((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleBulkDelete = async () => {
        if (selectedOrders.length === 0) return;
        if (!window.confirm(`Are you sure you want to delete ${selectedOrders.length} selected orders?`)) return;

        setBulkDeleting(true);
        try {
            let successCount = 0;
            let failCount = 0;
            const deletedIds = [];

            for (const id of selectedOrders) {
                try {
                    await api.deleteAdminOrder(id);
                    successCount += 1;
                    deletedIds.push(id);
                } catch (err) {
                    console.error(`Error deleting order ${id}:`, err);
                    failCount += 1;
                }
            }

            if (deletedIds.length > 0) {
                setOrders((prev) => prev.filter((order) => !deletedIds.includes(order._id)));
                setSelectedOrders((prev) => prev.filter((id) => !deletedIds.includes(id)));
            }

            alert(`Deletion Summary:\n- Success: ${successCount}\n- Failed: ${failCount}`);
        } catch (err) {
            console.error(err);
            alert(`Error: ${err.message}`);
        } finally {
            setBulkDeleting(false);
        }
    };

    if (loading) return <div style={{ color: '#fff', padding: '2rem' }}>Loading Orders...</div>;

    const pendingCount = filteredOrders.filter((order) =>
        ['pending', 'shipped'].includes(normalizeOrderStatus(order.status))
    ).length;
    const requestCount = filteredOrders.filter((order) =>
        ['cancel-pending', 'return-pending'].includes(normalizeOrderStatus(order.status))
    ).length;
    const allFilteredSelected = filteredOrders.length > 0 && filteredOrders.every((order) => selectedOrders.includes(order._id));

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '600', marginBottom: '1.5rem' }}>Order Management</h1>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div style={{ background: '#111315', padding: '12px 20px', borderRadius: '8px', border: '1px solid #2d3035', color: '#e0e0e0', fontSize: '0.9rem' }}>
                            <span style={{ color: '#9ca3af', marginRight: '8px' }}>Visible Orders:</span>
                            <span style={{ fontWeight: 'bold' }}>{filteredOrders.length}</span>
                            <span style={{ color: '#6b7280', marginLeft: '8px' }}>/ {orders.length}</span>
                        </div>
                        <div style={{ background: '#111315', padding: '12px 20px', borderRadius: '8px', border: '1px solid #2d3035', color: '#e0e0e0', fontSize: '0.9rem' }}>
                            <span style={{ color: '#9ca3af', marginRight: '8px' }}>Pending:</span>
                            <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>{pendingCount}</span>
                        </div>
                        <div style={{ background: '#111315', padding: '12px 20px', borderRadius: '8px', border: '1px solid #2d3035', color: '#e0e0e0', fontSize: '0.9rem' }}>
                            <span style={{ color: '#9ca3af', marginRight: '8px' }}>Requests:</span>
                            <span style={{ fontWeight: 'bold', color: '#f59e0b' }}>{requestCount}</span>
                        </div>
                    </div>
                    {selectedOrders.length > 0 && (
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
                            {bulkDeleting ? 'Deleting...' : `Delete Selected (${selectedOrders.length})`}
                        </button>
                    )}
                </div>

                <div style={{ marginTop: '1rem', background: '#111315', border: '1px solid #2d3035', borderRadius: '8px', padding: '1rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>From Date</label>
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            style={{ width: '100%', background: '#0f1113', color: '#fff', border: '1px solid #2d3035', borderRadius: '6px', padding: '8px 10px', fontSize: '0.85rem' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>To Date</label>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            style={{ width: '100%', background: '#0f1113', color: '#fff', border: '1px solid #2d3035', borderRadius: '6px', padding: '8px 10px', fontSize: '0.85rem' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Category</label>
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            style={{ width: '100%', background: '#0f1113', color: '#fff', border: '1px solid #2d3035', borderRadius: '6px', padding: '8px 10px', fontSize: '0.85rem' }}
                        >
                            <option value="all">All Categories</option>
                            {categoryOptions.map((category) => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Sort By Date</label>
                        <select
                            value={dateSort}
                            onChange={(e) => setDateSort(e.target.value)}
                            style={{ width: '100%', background: '#0f1113', color: '#fff', border: '1px solid #2d3035', borderRadius: '6px', padding: '8px 10px', fontSize: '0.85rem' }}
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                        </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'end' }}>
                        <button
                            onClick={() => {
                                setDateFrom('');
                                setDateTo('');
                                setCategoryFilter('all');
                                setDateSort('newest');
                            }}
                            style={{ width: '100%', background: '#1f2937', color: '#fff', border: '1px solid #374151', borderRadius: '6px', padding: '8px 12px', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}
                        >
                            Reset Filters
                        </button>
                    </div>
                </div>
            </div>

            <div className="table-responsive" style={{ background: '#111315', borderRadius: '8px', border: '1px solid #2d3035' }}>
                <table id="order-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#e0e0e0', fontSize: '0.875rem' }}>
                    <thead>
                        <tr style={{ background: '#1a1d21', textAlign: 'left', borderBottom: '1px solid #2d3035' }}>
                            <th style={{ padding: '1rem', width: '40px' }}>
                                <input
                                    type="checkbox"
                                    onChange={handleSelectAll}
                                    checked={allFilteredSelected}
                                    style={{ cursor: 'pointer' }}
                                />
                            </th>
                            <th style={{ padding: '1.25rem 1rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ID</th>
                            <th style={{ padding: '1.25rem 1rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>USER</th>
                            <th style={{ padding: '1.25rem 1rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>DATE</th>
                            <th style={{ padding: '1.25rem 1rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>TOTAL</th>
                            <th style={{ padding: '1.25rem 1rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>PAID</th>
                            <th style={{ padding: '1.25rem 1rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>DELIVERED</th>
                            <th style={{ padding: '1.25rem 1rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>STATUS</th>
                            <th style={{ padding: '1.25rem 1rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>MANAGE</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.length === 0 && (
                            <tr>
                                <td colSpan="9" style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                                    No orders found.
                                </td>
                            </tr>
                        )}

                        {filteredOrders.map((order) => {
                            const normalizedStatus = normalizeOrderStatus(order.status);
                            const isCancelled = normalizedStatus === 'cancelled';
                            const orderBusy = Boolean(
                                rowBusy[`${order._id}-status`] ||
                                rowBusy[`${order._id}-delete`] ||
                                bulkDeleting
                            );

                            return (
                                <tr key={order._id} style={{
                                    borderBottom: '1px solid #2d3035',
                                    background: selectedOrders.includes(order._id) ? 'rgba(99, 102, 241, 0.05)' : 'transparent'
                                }}>
                                    <td style={{ padding: '1rem' }}>
                                        <input
                                            type="checkbox"
                                            checked={selectedOrders.includes(order._id)}
                                            onChange={() => handleSelectItem(order._id)}
                                            style={{ cursor: 'pointer' }}
                                        />
                                    </td>
                                    <td style={{ padding: '1rem', color: '#6b7280' }}>...{String(order._id || '').substring(20, 24)}</td>
                                    <td style={{ padding: '1rem' }}>{order.user?.name || 'N/A'}</td>
                                    <td style={{ padding: '1rem' }}>{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}</td>
                                    <td style={{ padding: '1rem' }}>Rs. {Number(order.totalPrice || 0).toLocaleString('en-IN')}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {isCancelled ? (
                                            <span style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>Cancelled</span>
                                        ) : order.isPaid ? (
                                            <span style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                                                {order.paidAt ? new Date(order.paidAt).toLocaleDateString() : 'Paid'}
                                            </span>
                                        ) : (
                                            <span style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>Not Paid</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {isCancelled ? (
                                            <span style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>Cancelled</span>
                                        ) : order.isDelivered ? (
                                            <span style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                                                {order.deliveredAt ? new Date(order.deliveredAt).toLocaleDateString() : 'Delivered'}
                                            </span>
                                        ) : (
                                            <span style={{ color: '#fbbf24', background: 'rgba(251, 191, 36, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>Pending</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            color: normalizedStatus === 'delivered' ? '#10b981' :
                                                normalizedStatus === 'shipped' ? '#60a5fa' :
                                                normalizedStatus === 'cancel-pending' || normalizedStatus === 'return-pending' ? '#f59e0b' :
                                                normalizedStatus === 'cancelled' || normalizedStatus === 'returned' ? '#ef4444' : '#fbbf24',
                                            background: normalizedStatus === 'delivered' ? 'rgba(16, 185, 129, 0.1)' :
                                                normalizedStatus === 'shipped' ? 'rgba(96, 165, 250, 0.1)' :
                                                normalizedStatus === 'cancel-pending' || normalizedStatus === 'return-pending' ? 'rgba(245, 158, 11, 0.1)' :
                                                normalizedStatus === 'cancelled' || normalizedStatus === 'returned' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(251, 191, 36, 0.1)',
                                            padding: '4px 8px',
                                            borderRadius: '4px',
                                            fontSize: '0.75rem',
                                            fontWeight: '600',
                                            textTransform: 'uppercase'
                                        }}>
                                            {getOrderStatusLabel(normalizedStatus)}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <button
                                            onClick={() => setSelectedOrder(order)}
                                            className="action-icon-btn view"
                                            title="View Details"
                                            disabled={orderBusy}
                                            style={{ opacity: orderBusy ? 0.7 : 1 }}
                                        >
                                            <Eye size={16} />
                                        </button>

                                        <select
                                            value={normalizedStatus}
                                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                            disabled={orderBusy}
                                            style={{ background: '#000', color: '#fff', border: '1px solid #333', padding: '6px', borderRadius: '4px', fontSize: '0.8rem' }}
                                        >
                                            {ORDER_STATUS_OPTIONS.map((status) => (
                                                <option key={status} value={status}>
                                                    {status === 'cancel-pending' ? 'Cancel Requested' :
                                                        status === 'return-pending' ? 'Return Requested' :
                                                            `${status.charAt(0).toUpperCase()}${status.slice(1)}`}
                                                </option>
                                            ))}
                                        </select>

                                        <button
                                            onClick={() => handleDelete(order._id)}
                                            className="action-icon-btn delete"
                                            title="Delete Order"
                                            disabled={orderBusy}
                                            style={{ opacity: orderBusy ? 0.7 : 1 }}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {selectedOrder && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ background: '#111315', padding: '2rem', borderRadius: '12px', width: '90%', maxWidth: '600px', border: '1px solid #333' }}>
                        <h2 style={{ marginBottom: '1rem' }}>Order Details</h2>
                        <p><strong>ID:</strong> {selectedOrder._id}</p>
                        <p><strong>Customer:</strong> {selectedOrder.user?.name || 'N/A'} ({selectedOrder.user?.email || 'N/A'})</p>
                        <p><strong>Address:</strong> {selectedOrder.shippingAddress?.address || 'N/A'}</p>

                        {(selectedOrder.cancelRequest?.isRequested || normalizeOrderStatus(selectedOrder.status) === 'cancel-pending') && (
                            <div style={{ marginTop: '1rem', padding: '10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '8px' }}>
                                <h4 style={{ color: '#ef4444', marginBottom: '5px' }}>Cancellation Request</h4>
                                <p style={{ margin: 0 }}><strong>Reason:</strong> {selectedOrder.cancelRequest?.reason || 'N/A'}</p>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#9ca3af' }}>
                                    Requested on: {selectedOrder.cancelRequest?.requestedAt ? new Date(selectedOrder.cancelRequest.requestedAt).toLocaleString() : 'N/A'}
                                </p>
                            </div>
                        )}

                        {(selectedOrder.returnRequest?.isRequested || normalizeOrderStatus(selectedOrder.status) === 'return-pending') && (
                            <div style={{ marginTop: '1rem', padding: '10px', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid #f59e0b', borderRadius: '8px' }}>
                                <h4 style={{ color: '#f59e0b', marginBottom: '5px' }}>Return Request</h4>
                                <p style={{ margin: 0 }}><strong>Reason:</strong> {selectedOrder.returnRequest?.reason || 'N/A'}</p>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#9ca3af' }}>
                                    Requested on: {selectedOrder.returnRequest?.requestedAt ? new Date(selectedOrder.returnRequest.requestedAt).toLocaleString() : 'N/A'}
                                </p>
                            </div>
                        )}

                        <h3 style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>Items</h3>
                        <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                            {(selectedOrder.orderItems || []).map((item, index) => (
                                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #222' }}>
                                    <span>{item.name} (x{item.qty})</span>
                                    <span>Rs. {Number(item.price || 0)}</span>
                                </div>
                            ))}
                            {(!selectedOrder.orderItems || selectedOrder.orderItems.length === 0) && (
                                <p style={{ color: '#9ca3af', margin: '0.5rem 0 0 0' }}>No order items found.</p>
                            )}
                        </div>

                        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                            {!selectedOrder.isDelivered && (
                                <button
                                    onClick={() => { handleStatusChange(selectedOrder._id, 'delivered'); setSelectedOrder(null); }}
                                    style={{ background: '#10b981', color: '#000', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                                >
                                    Mark Delivered
                                </button>
                            )}
                            <button
                                onClick={() => setSelectedOrder(null)}
                                style={{ background: '#333', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminOrderPage;
