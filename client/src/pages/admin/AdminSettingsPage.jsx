import React, { useState, useEffect } from 'react';

const AdminSettingsPage = () => {
    const [formData, setFormData] = useState({
        siteName: 'CamWorld',
        supportEmail: 'camworld193@gmail.com',
        phoneNumber: '+91 79079 73193',
        maintenanceMode: false,
        allowRegistration: true
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        // In a real app, fetch settings from backend
        // const fetchSettings = async () => { ... }
        // fetchSettings();
        const savedSettings = localStorage.getItem('siteSettings');
        if (savedSettings) {
            setFormData(JSON.parse(savedSettings));
        }
    }, []);

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            localStorage.setItem('siteSettings', JSON.stringify(formData));
            setMessage('Settings updated successfully!');
            setLoading(false);
            setTimeout(() => setMessage(''), 3000);
        }, 1000);
    };

    return (
        <div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: '2rem', fontWeight: '600' }}>System Settings</h1>

            {message && <div style={{
                background: 'rgba(16, 185, 129, 0.1)',
                color: '#10b981',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                border: '1px solid rgba(16, 185, 129, 0.2)'
            }}>
                {message}
            </div>}

            <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px', border: '1px solid #2d3035', maxWidth: '800px' }}>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* General Settings */}
                    <div>
                        <h3 style={{ color: '#9ca3af', marginBottom: '1rem', borderBottom: '1px solid #2d3035', paddingBottom: '0.5rem' }}>General Information</h3>
                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            <div>
                                <label style={labelStyle}>Website Name</label>
                                <input
                                    type="text"
                                    name="siteName"
                                    value={formData.siteName}
                                    onChange={handleChange}
                                    style={inputStyle}
                                />
                            </div>
                            <div className="grid-2-cols">
                                <div>
                                    <label style={labelStyle}>Support Email</label>
                                    <input
                                        type="email"
                                        name="supportEmail"
                                        value={formData.supportEmail}
                                        onChange={handleChange}
                                        style={inputStyle}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>Phone Number</label>
                                    <input
                                        type="text"
                                        name="phoneNumber"
                                        value={formData.phoneNumber}
                                        onChange={handleChange}
                                        style={inputStyle}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* System Controls */}
                    <div>
                        <h3 style={{ color: '#9ca3af', marginBottom: '1rem', borderBottom: '1px solid #2d3035', paddingBottom: '0.5rem' }}>System Controls</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                <input
                                    type="checkbox"
                                    name="maintenanceMode"
                                    checked={formData.maintenanceMode}
                                    onChange={handleChange}
                                    style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                                />
                                <div>
                                    <div style={{ fontWeight: '500' }}>Maintenance Mode</div>
                                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>Temporarily disable public access to the products</div>
                                </div>
                            </label>

                            <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                <input
                                    type="checkbox"
                                    name="allowRegistration"
                                    checked={formData.allowRegistration}
                                    onChange={handleChange}
                                    style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                                />
                                <div>
                                    <div style={{ fontWeight: '500' }}>Allow User Registration</div>
                                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>Enable or disable new user signups</div>
                                </div>
                            </label>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} style={{
                        marginTop: '1rem',
                        padding: '14px',
                        background: 'var(--primary)',
                        color: '#000',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.7 : 1,
                        width: 'fit-content',
                        alignSelf: 'flex-end',
                        paddingLeft: '3rem',
                        paddingRight: '3rem'
                    }}>
                        {loading ? 'Saving...' : 'Save Settings'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const labelStyle = {
    display: 'block',
    marginBottom: '0.5rem',
    color: '#9ca3af',
    fontSize: '0.9rem'
};

const inputStyle = {
    width: '100%',
    padding: '12px',
    background: '#111315',
    border: '1px solid #2d3035',
    color: '#fff',
    borderRadius: '8px',
    outline: 'none'
};

export default AdminSettingsPage;
