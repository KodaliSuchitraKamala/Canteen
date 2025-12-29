import React from 'react';

export function ProgressBar({ label, count, total }) {
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

    return (
        <div className="mb-4">
            <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
                <strong>{label}</strong>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{count} votes ({percentage}%)</span>
            </div>
            <div style={{
                height: '12px',
                background: '#e2e8f0',
                borderRadius: '50px',
                overflow: 'hidden'
            }}>
                <div style={{
                    height: '100%',
                    width: `${percentage}%`,
                    background: 'linear-gradient(90deg, var(--primary-color), var(--secondary-color))',
                    borderRadius: '50px',
                    transition: 'width 1s ease-in-out'
                }} />
            </div>
        </div>
    );
}
