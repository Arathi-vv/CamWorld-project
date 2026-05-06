import React, { useState } from 'react';
import { X, Upload, Info } from 'lucide-react';
import * as api from '../api';

const RefundRequestModal = ({ show, onClose, orderId, productName, onSubmitSuccess, policy, processingTime }) => {
    const [reason, setReason] = useState('');
    const [customReason, setCustomReason] = useState('');
    const [images, setImages] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    if (!show) return null;

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        setUploading(true);
        try {
            const uploadedUrls = [];
            for (const file of files) {
                const formData = new FormData();
                formData.append('image', file);
                const { data } = await api.API.post('/upload', formData);
                uploadedUrls.push(data.url);
            }
            setImages([...images, ...uploadedUrls]);
        } catch (error) {
            alert('Image upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const finalReason = reason === 'Other' ? `Other: ${customReason.trim()}` : reason;
        if (!finalReason.trim()) return alert('Please provide a reason');
        
        setSubmitting(true);
        try {
            await api.requestRefund({ orderId, reason: finalReason, images, type: 'refund' });
            onSubmitSuccess('refund');
            onClose();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to submit refund request');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
        }}>
            <div className="glass-panel" style={{
                width: '100%',
                maxWidth: '500px',
                borderRadius: '15px',
                padding: '2rem',
                position: 'relative',
                maxHeight: '90vh',
                overflowY: 'auto'
            }}>
                <button onClick={onClose} style={{ position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}>
                    <X size={24} />
                </button>

                <h2 style={{ marginBottom: '1.5rem' }}>Return <span className="gradient-text">Product</span></h2>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <label style={{ fontSize: '0.65rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Order ID</label>
                        <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>#{orderId.substring(orderId.length - 8)}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <label style={{ fontSize: '0.65rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Product Instance</label>
                        <div style={{ fontSize: '0.85rem', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{productName || 'Order Items'}</div>
                    </div>
                </div>

                <div style={{ background: 'rgba(0, 243, 255, 0.05)', padding: '1rem', borderRadius: '10px', marginBottom: '1.5rem', border: '1px solid rgba(0, 243, 255, 0.2)' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>
                        <Info size={16} /> Refund Policy Highlights
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#fff' }}>{policy || 'All requests are subject to approval.'}</p>
                    <p style={{ margin: '8px 0 0 0', fontSize: '0.8rem', color: 'var(--text-dim)' }}>Processing Time: {processingTime || '3-5 working days'}</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.2rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Reason for Return</label>
                        <select 
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            required
                            style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', marginBottom: '1rem' }}
                        >
                            <option value="" style={{ background: '#111' }}>Select a reason</option>
                            <option value="Defective CCTV camera" style={{ background: '#111' }}>Defective CCTV camera</option>
                            <option value="Wrong product delivered" style={{ background: '#111' }}>Wrong product delivered</option>
                            <option value="Damaged item" style={{ background: '#111' }}>Damaged item</option>
                            <option value="Not satisfied" style={{ background: '#111' }}>Not satisfied</option>
                            <option value="Other" style={{ background: '#111' }}>Other (Explain below)</option>
                        </select>

                        {reason === 'Other' && (
                            <textarea 
                                value={customReason}
                                onChange={(e) => setCustomReason(e.target.value)}
                                required
                                style={{ width: '100%', height: '80px', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', resize: 'none' }}
                                placeholder="Please explain the reason..."
                            />
                        )}
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Upload Proof (Images)</label>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                            {images.map((url, i) => (
                                <div key={i} style={{ width: '60px', height: '60px', borderRadius: '6px', overflow: 'hidden', position: 'relative' }}>
                                    <img src={url} alt="proof" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <button 
                                        type="button"
                                        onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                                        style={{ position: 'absolute', top: 0, right: 0, background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '18px', height: '18px', fontSize: '10px', cursor: 'pointer' }}>
                                        X
                                    </button>
                                </div>
                            ))}
                            <label style={{
                                width: '60px', height: '60px', borderRadius: '6px', border: '2px dashed #444', 
                                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                                color: '#666'
                            }}>
                                {uploading ? '...' : <Upload size={20} />}
                                <input type="file" multiple hidden onChange={handleImageUpload} disabled={uploading} />
                            </label>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Upload images (optional) of the product condition.</p>
                    </div>

                    <button 
                        type="submit" 
                        disabled={submitting}
                        className="btn-primary" 
                        style={{ width: '100%', padding: '15px', fontWeight: 'bold' }}
                    >
                        {submitting ? 'Submitting...' : 'Submit Return Request'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default RefundRequestModal;
