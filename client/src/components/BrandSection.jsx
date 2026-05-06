import React from 'react';

const brands = [
    "Hikvision",
    "CP-Plus",
    "Dahua",
    "TP-Link",
    "Imou"
];

const BrandSection = () => {
    return (
        <div style={{
            padding: '4rem 0',
            background: 'var(--bg-card)',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            borderBottom: '1px solid rgba(255,255,255,0.05)'
        }}>
            <div className="container" style={{ textAlign: 'center' }}>
                <p style={{
                    color: 'var(--text-dim)',
                    marginBottom: '2rem',
                    letterSpacing: '2px',
                    fontFamily: "'Poppins', sans-serif"
                }}>
                    TRUSTED BRANDS
                </p>
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '4rem'
                }}>
                    {brands.map((brand, index) => (
                        <div key={index} style={{
                            fontSize: '1.25rem',
                            fontWeight: 'bold',
                            color: 'rgba(255,255,255,0.5)',
                            fontFamily: "'Poppins', sans-serif",
                            transition: 'all 0.3s',
                            cursor: 'default'
                        }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.color = 'var(--primary)';
                                e.currentTarget.style.textShadow = '0 0 20px var(--primary)';
                                e.currentTarget.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.color = 'rgba(255,255,255,0.5)';
                                e.currentTarget.style.textShadow = 'none';
                                e.currentTarget.style.transform = 'scale(1)';
                            }}
                        >
                            {brand}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default BrandSection;
