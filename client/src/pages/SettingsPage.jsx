import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api';

const SettingsPage = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [profilePicture, setProfilePicture] = useState('');
    
    // Address States
    const [addresses, setAddresses] = useState([]);
    const [isAddingAddress, setIsAddingAddress] = useState(false);
    const [newAddress, setNewAddress] = useState({
        fullName: '', phone: '', pincode: '', city: '', state: '', addressLine: '', landmark: '', isDefault: false
    });

    const [isUpdating, setIsUpdating] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data } = await api.getProfile();
                setUser(data);
                setName(data.name);
                setEmail(data.email);
                setPhone(data.phone || '');
                setProfilePicture(data.profilePicture || '');
                fetchAddresses();
            } catch (err) {
                console.error(err);
                navigate('/login');
            }
        };
        fetchProfile();
    }, [navigate]);

    const fetchAddresses = async () => {
        try {
            const { data } = await api.getAddresses();
            setAddresses(data);
        } catch (err) {
            console.error('Failed to fetch addresses');
        }
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        try {
            await api.addAddress(newAddress);
            setNewAddress({ fullName: '', phone: '', pincode: '', city: '', state: '', addressLine: '', landmark: '', isDefault: false });
            setIsAddingAddress(false);
            fetchAddresses();
            setMessage('Address added successfully!');
        } catch (err) {
            setError('Failed to add address');
        }
    };

    const handleDeleteAddress = async (id) => {
        if (!window.confirm('Delete this address?')) return;
        try {
            await api.deleteAddress(id);
            fetchAddresses();
        } catch (err) {
            setError('Failed to delete address');
        }
    };

    const handleSetDefault = async (id) => {
        try {
            await api.updateAddress(id, { isDefault: true });
            fetchAddresses();
        } catch (err) {
            setError('Failed to update default address');
        }
    };

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);
        setIsUploading(true);

        try {
            const { data } = await api.uploadProfilePicture(formData);
            setProfilePicture(data.profilePicture);
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            userInfo.profilePicture = data.profilePicture;
            localStorage.setItem('userInfo', JSON.stringify(userInfo));
            setMessage('Profile picture updated!');
        } catch (err) {
            setError('Upload failed. Images only (jpg/png).');
        } finally {
            setIsUploading(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (password && password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setIsUpdating(true);
        try {
            const { data } = await api.updateProfile({ 
                name, email, phone, password 
            });
            localStorage.setItem('userInfo', JSON.stringify(data));
            setUser(data);
            setMessage('Profile updated successfully!');
            setPassword('');
            setConfirmPassword('');
        } catch (err) {
            setError(err.response?.data?.message || 'Update failed');
        } finally {
            setIsUpdating(false);
        }
    };

    if (!user) return <div style={{ padding: '100px', textAlign: 'center', color: '#fff' }}>Loading...</div>;

    return (
        <div style={{ color: '#fff', maxWidth: '800px', margin: '0 auto', paddingBottom: '50px' }}>
            <h1 style={{ marginBottom: '2rem' }}>Account <span className="gradient-text">Settings</span></h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                {/* Left: Profile Picture */}
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', borderRadius: '16px', height: 'fit-content' }}>
                    <div style={{ position: 'relative', width: '150px', height: '150px', margin: '0 auto 1.5rem' }}>
                        <img 
                            src={profilePicture || `https://ui-avatars.com/api/?name=${name}&background=00f3ff&color=000&size=150`} 
                            alt="Profile" 
                            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)' }}
                        />
                        {isUploading && (
                            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <div className="spinner" style={{ width: '30px', height: '30px', border: '3px solid transparent', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                            </div>
                        )}
                    </div>
                    <label style={{ cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '8px 16px', borderRadius: '8px', fontSize: '0.9rem' }}>
                        {isUploading ? 'Uploading...' : 'Change Photo'}
                        <input type="file" hidden onChange={handleUpload} accept="image/*" />
                    </label>
                </div>

                {/* Right: Update Form */}
                <div className="glass-panel" style={{ padding: '2rem', borderRadius: '16px' }}>
                    {message && <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '12px', borderRadius: '8px', marginBottom: '1.5rem' }}>{message}</div>}
                    {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '1.5rem' }}>{error}</div>}

                    <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-dim)' }}>Name</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)} style={inputStyle} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-dim)' }}>Phone</label>
                                <input type="text" value={phone} onChange={e => setPhone(e.target.value)} style={inputStyle} />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-dim)' }}>Email</label>
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} />
                        </div>

                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3 style={{ fontSize: '1rem', margin: 0 }}>Saved Addresses</h3>
                                <button type="button" onClick={() => setIsAddingAddress(!isAddingAddress)} style={{ background: 'transparent', border: '1px solid var(--primary)', color: 'var(--primary)', padding: '4px 12px', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer' }}>
                                    {isAddingAddress ? 'Cancel' : '+ Add New'}
                                </button>
                            </div>

                            {isAddingAddress && (
                                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                        <input placeholder="Full Name" value={newAddress.fullName} onChange={e => setNewAddress({...newAddress, fullName: e.target.value})} style={inputStyle} />
                                        <input placeholder="Phone" value={newAddress.phone} onChange={e => setNewAddress({...newAddress, phone: e.target.value})} style={inputStyle} />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                        <input placeholder="Pincode" value={newAddress.pincode} onChange={e => setNewAddress({...newAddress, pincode: e.target.value})} style={inputStyle} />
                                        <input placeholder="City" value={newAddress.city} onChange={e => setNewAddress({...newAddress, city: e.target.value})} style={inputStyle} />
                                        <input placeholder="State" value={newAddress.state} onChange={e => setNewAddress({...newAddress, state: e.target.value})} style={inputStyle} />
                                    </div>
                                    <input placeholder="Address (House No, Building, Street)" value={newAddress.addressLine} onChange={e => setNewAddress({...newAddress, addressLine: e.target.value})} style={{...inputStyle, marginBottom: '1rem'}} />
                                    <input placeholder="Landmark (Optional)" value={newAddress.landmark} onChange={e => setNewAddress({...newAddress, landmark: e.target.value})} style={{...inputStyle, marginBottom: '1rem'}} />
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', cursor: 'pointer' }}>
                                        <input type="checkbox" checked={newAddress.isDefault} onChange={e => setNewAddress({...newAddress, isDefault: e.target.checked})} />
                                        Set as default address
                                    </label>
                                    <button type="button" onClick={handleAddAddress} style={{ width: '100%', marginTop: '1rem', padding: '10px', background: 'var(--primary)', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                                        SAVE ADDRESS
                                    </button>
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {addresses.map(addr => (
                                    <div key={addr._id} style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: addr.isDefault ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                            <span style={{ fontWeight: 'bold' }}>{addr.fullName} {addr.isDefault && <span style={{ fontSize: '0.7rem', background: 'var(--primary)', color: '#000', padding: '2px 6px', borderRadius: '4px', marginLeft: '10px' }}>DEFAULT</span>}</span>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                {!addr.isDefault && <button type="button" onClick={() => handleSetDefault(addr._id)} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer' }}>Set Default</button>}
                                                <button type="button" onClick={() => handleDeleteAddress(addr._id)} style={{ background: 'transparent', border: 'none', color: '#ef4444', fontSize: '0.75rem', cursor: 'pointer' }}>Delete</button>
                                            </div>
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)', lineHeight: '1.4' }}>
                                            {addr.addressLine}, {addr.landmark && `${addr.landmark}, `}{addr.city}, {addr.state} - {addr.pincode}
                                            <br />
                                            Phone: {addr.phone}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                            <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Security</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <input type="password" placeholder="New Password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} />
                                <input type="password" placeholder="Confirm New Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={inputStyle} />
                            </div>
                        </div>

                        <button type="submit" disabled={isUpdating} style={{
                            background: 'var(--primary)', color: '#000', padding: '12px', borderRadius: '12px', fontWeight: 'bold', border: 'none', cursor: 'pointer', marginTop: '1rem'
                        }}>
                            {isUpdating ? 'SAVING...' : 'SAVE CHANGES'}
                        </button>
                    </form>
                </div>
            </div>
            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

const inputStyle = {
    width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none', boxSizing: 'border-box'
};

export default SettingsPage;
