import React, { useState } from 'react';
import { ChefHat } from 'lucide-react';

export function Card({ item, onVote, disabled }) {
    const [imageError, setImageError] = useState(false);

    return (
        <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ 
                height: '200px', 
                overflow: 'hidden', 
                borderRadius: 'var(--radius)', 
                marginBottom: '1rem', 
                background: '#f8f9fa',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                {!imageError ? (
                    <img
                        src={item.image}
                        alt={item.name}
                        style={{ 
                            width: '100%', 
                            height: '100%', 
                            objectFit: 'cover' 
                        }}
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div style={{ 
                        display: 'flex', 
                        flexDirection: 'column',
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        height: '100%',
                        padding: '1rem',
                        textAlign: 'center',
                        color: '#6c757d'
                    }}>
                        <ChefHat size={48} style={{ marginBottom: '0.5rem' }} />
                        <div>{item.name}</div>
                    </div>
                )}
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
