import React from 'react';
import { Link } from 'react-router-dom';
import { Utensils } from 'lucide-react';

export function Navbar() {
    return (
        <nav style={{
            background: 'var(--card-bg)',
            padding: '1rem 2rem',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 100
        }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.25rem' }}>
                <div style={{ background: 'var(--primary-color)', padding: '0.5rem', borderRadius: '8px', display: 'flex' }}>
                    <Utensils color="white" size={20} />
                </div>
                <span style={{ color: 'var(--primary-color)' }}>CanteenVote</span>
            </Link>
            <div>
                <Link to="/admin" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Admin</Link>
            </div>
        </nav>
    );
}
