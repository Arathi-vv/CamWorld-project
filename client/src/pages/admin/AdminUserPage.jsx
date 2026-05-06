import React, { useEffect, useState } from 'react';
import { Ban, CheckCircle, Trash2, UserPlus, X, Mail, Phone, Lock, User as UserIcon, MapPin } from 'lucide-react';
import * as api from '../../api';

const AdminUserPage = () => {
    const [users, setUsers] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newUser, setNewUser] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'user',
        address: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: 'India'
        }
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const { data } = await api.fetchUsers();
            setUsers(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        try {
            await api.createUser(newUser);
            alert('User added successfully');
            setShowAddModal(false);
            setNewUser({
                name: '',
                email: '',
                password: '',
                phone: '',
                role: 'user',
                address: { street: '', city: '', state: '', zipCode: '', country: 'India' }
            });
            fetchUsers();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Error adding user');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this user?')) {
            try {
                await api.deleteUser(id);
                alert('User removed successfully');
                fetchUsers();
            } catch (err) {
                console.error(err);
                alert(err.response?.data?.message || 'Network error while removing user');
            }
        }
    };

    const toggleStatus = async (user) => {
        const action = user.status === 'blocked' ? 'unblock' : 'block';
        if (!window.confirm(`Are you sure you want to ${action} this user?`)) return;

        try {
            const newStatus = user.status === 'blocked' ? 'active' : 'blocked';
            
            // Optimistic update
            setUsers(users.map(u => u._id === user._id ? { ...u, status: newStatus } : u));

            await api.toggleUserStatus(user._id, newStatus);
        } catch (err) {
            console.error('Toggle Status Error:', err);
            alert('Error: ' + (err.response?.data?.message || err.message));
            fetchUsers(); // Revert on error
        }
    };

    const toggleRefundRestriction = async (user) => {
        const action = user.refundRestrictions ? 'lift' : 'apply';
        if (!window.confirm(`Are you sure you want to ${action} refund restrictions for this user?`)) return;

        try {
            const newRestriction = !user.refundRestrictions;
            
            // Optimistic update
            setUsers(users.map(u => u._id === user._id ? { ...u, refundRestrictions: newRestriction } : u));

            await api.toggleUserRefundRestriction(user._id, newRestriction);
        } catch (err) {
            console.error('Toggle Restriction Error:', err);
            alert('Error: ' + (err.response?.data?.message || err.message));
            fetchUsers();
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedUsers(users.map(u => u._id));
        } else {
            setSelectedUsers([]);
        }
    };

    const handleSelectItem = (id) => {
        if (selectedUsers.includes(id)) {
            setSelectedUsers(selectedUsers.filter(item => item !== id));
        } else {
            setSelectedUsers([...selectedUsers, id]);
        }
    };

    const handleBulkDelete = async () => {
        const toDelete = selectedUsers.filter(id => {
            const user = users.find(u => u._id === id);
            return user && user.role !== 'admin';
        });

        if (toDelete.length === 0) {
            alert('Cannot delete admin users');
            return;
        }

        if (window.confirm(`Are you sure you want to remove ${toDelete.length} selected users?`)) {
            try {
                let successCount = 0;
                const deletedIds = [];

                for (const id of toDelete) {
                    try {
                        await api.deleteUser(id);
                        successCount++;
                        deletedIds.push(id);
                    } catch (err) {
                        console.error(`Error deleting user ${id}:`, err);
                    }
                }

                if (deletedIds.length > 0) {
                    setUsers((prev) => prev.filter((user) => !deletedIds.includes(user._id)));
                }
                setSelectedUsers((prev) => prev.filter((id) => !deletedIds.includes(id)));
                alert(`Success: ${successCount} users removed`);
            } catch (err) {
                console.error(err);
                alert(`Error: ${err.message}`);
            }
        }
    };

    if (loading) return <div style={{ color: '#fff', padding: '2rem' }}>Loading Users...</div>;

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: '800', margin: 0 }}>USER <span className="gradient-text">MANAGEMENT</span></h1>
                    <button 
                        onClick={() => setShowAddModal(true)}
                        style={{
                            background: 'var(--primary)',
                            color: '#000',
                            border: 'none',
                            padding: '10px 20px',
                            borderRadius: '8px',
                            fontWeight: '700',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer'
                        }}
                    >
                        <UserPlus size={18} /> ADD USER
                    </button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div className="glass-panel" style={{ padding: '16px 24px', borderRadius: '12px', minWidth: '150px' }}>
                            <span style={{ color: 'var(--text-dim)', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>Total Users</span>
                            <span style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '1.5rem', display: 'block' }}>{users.length}</span>
                        </div>
                        <div className="glass-panel" style={{ padding: '16px 24px', borderRadius: '12px', minWidth: '150px' }}>
                            <span style={{ color: 'var(--text-dim)', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>Admins</span>
                            <span style={{ fontWeight: '800', color: '#10b981', fontSize: '1.5rem', display: 'block' }}>{users.filter(u => u.role === 'admin').length}</span>
                        </div>
                        <div className="glass-panel" style={{ padding: '16px 24px', borderRadius: '12px', minWidth: '150px' }}>
                            <span style={{ color: 'var(--text-dim)', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>Blocked</span>
                            <span style={{ fontWeight: '800', color: '#ef4444', fontSize: '1.5rem', display: 'block' }}>{users.filter(u => u.status === 'blocked').length}</span>
                        </div>
                    </div>
                    {selectedUsers.length > 0 && (
                        <button
                            onClick={handleBulkDelete}
                            style={{ background: '#ef4444', color: 'white', border: 'none', padding: '10px 20px', fontWeight: '600', borderRadius: '8px', cursor: 'pointer' }}>
                            Delete Selected ({selectedUsers.length})
                        </button>
                    )}
                </div>
            </div>

            {/* User List Table */}
            <div className="table-responsive glass-panel" style={{ borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.03)', textAlign: 'left' }}>
                            <th style={{ padding: '1rem', width: '40px' }}>
                                <input type="checkbox" onChange={handleSelectAll} checked={users.length > 0 && selectedUsers.length === users.length} />
                            </th>
                            <th style={{ padding: '1rem', color: 'var(--text-dim)', fontSize: '0.75rem' }}>NAME</th>
                            <th style={{ padding: '1rem', color: 'var(--text-dim)', fontSize: '0.75rem' }}>EMAIL</th>
                            <th style={{ padding: '1rem', color: 'var(--text-dim)', fontSize: '0.75rem' }}>ROLE</th>
                            <th style={{ padding: '1rem', color: 'var(--text-dim)', fontSize: '0.75rem' }}>STATUS</th>
                            <th style={{ padding: '1rem', color: 'var(--text-dim)', fontSize: '0.75rem' }}>ACTION</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '1rem' }}>
                                    <input type="checkbox" checked={selectedUsers.includes(user._id)} onChange={() => handleSelectItem(user._id)} />
                                </td>
                                <td style={{ padding: '1rem', fontWeight: '600' }}>{user.name}</td>
                                <td style={{ padding: '1rem', color: 'var(--text-dim)' }}>{user.email}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '4px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700',
                                        background: user.role === 'admin' ? 'rgba(0, 225, 255, 0.1)' : 'rgba(255,255,255,0.05)',
                                        color: user.role === 'admin' ? 'var(--primary)' : 'inherit'
                                    }}>{user.role.toUpperCase()}</span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <span style={{
                                            padding: '4px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700',
                                            background: user.status === 'blocked' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                            color: user.status === 'blocked' ? '#ef4444' : '#10b981',
                                            textAlign: 'center'
                                        }}>{(user.status || 'active').toUpperCase()}</span>
                                        {user.isFraudFlagged && (
                                            <span style={{ 
                                                fontSize: '0.6rem', background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', 
                                                padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', textAlign: 'center'
                                            }}>
                                                🚩 FRAUD FLAG
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button onClick={() => toggleStatus(user)} className="action-icon-btn" title={user.status === 'blocked' ? 'Unblock' : 'Block'}>
                                            {user.status === 'blocked' ? <CheckCircle size={18} color="#10b981" /> : <Ban size={18} color="#ef4444" />}
                                        </button>
                                        <button 
                                            onClick={() => toggleRefundRestriction(user)} 
                                            className="action-icon-btn" 
                                            title={user.refundRestrictions ? 'Lift Refund Restriction' : 'Restrict Refunds'}
                                            style={{ color: user.refundRestrictions ? '#ef4444' : '#666' }}
                                        >
                                            <Lock size={18} />
                                        </button>
                                        <button onClick={() => handleDelete(user._id)} disabled={user.role === 'admin'} className="action-icon-btn" title="Delete">
                                            <Trash2 size={18} color={user.role === 'admin' ? '#333' : '#ef4444'} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add User Modal */}
            {showAddModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '600px', borderRadius: '24px', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Register <span className="gradient-text">Offline User</span></h2>
                            <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={24} /></button>
                        </div>

                        <form onSubmit={handleAddUser} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div className="grid-2-cols">
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-dim)' }}><UserIcon size={14} /> Full Name</label>
                                    <input type="text" required placeholder="Full Name" value={newUser.name} onChange={(e) => setNewUser({...newUser, name: e.target.value})} style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-dim)' }}><Mail size={14} /> Email</label>
                                    <input type="email" required placeholder="email@gmail.com" value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff' }} />
                                </div>
                            </div>

                            <div className="grid-2-cols">
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-dim)' }}><Lock size={14} /> Password</label>
                                    <input type="password" required placeholder="Temporary Password" value={newUser.password} onChange={(e) => setNewUser({...newUser, password: e.target.value})} style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-dim)' }}><Phone size={14} /> Phone Number</label>
                                    <input type="tel" required placeholder="Phone Number" value={newUser.phone} onChange={(e) => setNewUser({...newUser, phone: e.target.value})} style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff' }} />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-dim)' }}><MapPin size={14} /> City</label>
                                <input type="text" placeholder="City" value={newUser.address.city} onChange={(e) => setNewUser({...newUser, address: {...newUser.address, city: e.target.value}})} style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff' }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-dim)' }}>Assign Role</label>
                                <select value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value})} style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff' }}>
                                    <option value="user">Customer</option>
                                    <option value="technician">Technician</option>
                                    <option value="admin">Administrator</option>
                                </select>
                            </div>

                            <button type="submit" style={{ marginTop: '1rem', background: 'var(--primary)', color: '#000', padding: '16px', borderRadius: '12px', fontWeight: '800', border: 'none', cursor: 'pointer', boxShadow: '0 10px 20px rgba(0,225,255,0.2)' }}>
                                REGISTER USER
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .action-icon-btn {
                    padding: 8px;
                    border-radius: 8px;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.1);
                    cursor: pointer;
                    transition: all 0.2s;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .action-icon-btn:hover:not(:disabled) {
                    background: rgba(255,255,255,0.1);
                    transform: scale(1.1);
                }
                .action-icon-btn:disabled {
                    opacity: 0.3;
                    cursor: not-allowed;
                }
            `}</style>
        </div>
    );
};

export default AdminUserPage;
