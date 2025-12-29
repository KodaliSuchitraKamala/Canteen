import React from 'react';
import { ChefHat } from 'lucide-react';

export function Card({ item, onVote, disabled }) {
    return (
        <div className="card">
            <div style={{ height: '200px', overflow: 'hidden', borderRadius: 'var(--radius)', marginBottom: '1rem', background: '#eee' }}>
                <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                    }}
                />
                <div style={{ display: 'none', height: '100%', width: '100%', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9' }}>
                    <ChefHat size={48} color="var(--text-secondary)" />
                </div>
            </div>
            <div className="flex-between">
                <h3>{item.name}</h3>
                {/* We might show votes here only if allowed, but usually not on voting screen until voted */}
            </div>
            <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.5rem' }}
                onClick={() => onVote(item.id)}
                disabled={disabled}
            >
                Vote Now
            </button>
        </div>
    );
}
