import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Navbar } from '../components/Navbar';
import { Trash2, Plus, RotateCcw } from 'lucide-react';

export default function Admin() {
    const [items, setItems] = useState([]);
    const [newItemName, setNewItemName] = useState('');

    const load = async () => {
        const data = await api.getItems();
        setItems(data);
    };

    useEffect(() => {
        load();
    }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newItemName.trim()) return;
        await api.addItem(newItemName);
        setNewItemName('');
        load();
    };

    const handleResetVotes = async () => {
        if (window.confirm('Are you sure you want to reset all votes to zero?')) {
            try {
                await api.resetVotes();
                await load();
            } catch (error) {
                alert('Failed to reset votes: ' + error.message);
            }
        }
    };

    const handleRestartVoting = async () => {
        console.log('Restart voting button clicked');
        if (window.confirm('Are you sure you want to restart voting? This will select new random items and reset all votes.')) {
            try {
                console.log('Sending request to restart voting...');
                const response = await fetch('http://localhost:5001/api/admin/reset-items', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                
                const result = await response.json();
                console.log('Server response:', result);
                
                if (!response.ok) {
                    throw new Error(result.error || 'Failed to restart voting');
                }
                
                // Clear any existing voting state
                localStorage.removeItem('has_voted');
                
                // Show success message and redirect to home page
                alert('Voting has been restarted with new items! Redirecting to home page...');
                window.location.href = '/';
                
            } catch (error) {
                console.error('Error restarting voting:', error);
                alert('Failed to restart voting: ' + error.message);
            }
        }
    };

    return (
        <div>
            <Navbar />
            <div className="container">
                <div className="flex-between mb-4">
                    <h1>Admin Dashboard</h1>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button 
                            onClick={handleRestartVoting} 
                            className="btn" 
                            style={{ 
                                backgroundColor: '#ffc107',
                                color: '#000',
                                border: 'none',
                                padding: '0.5rem 1rem',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                fontWeight: '500',
                                transition: 'background-color 0.2s',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e0a800'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#ffc107'}
                        >
                            <RotateCcw size={16} /> Restart Voting
                        </button>
                        <button 
                            onClick={handleResetVotes} 
                            className="btn btn-danger" 
                            style={{ 
                                background: 'var(--danger)', 
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            <Trash2 size={16} /> Reset Votes
                        </button>
                    </div>
                </div>

                <div className="card mb-4">
                    <h3>Add New Menu Item</h3>
                    <form onSubmit={handleAdd} style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <input
                            type="text"
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            placeholder="Course Name (e.g. Pasta)"
                            style={{
                                flex: 1,
                                padding: '0.75rem',
                                border: '1px solid #ddd',
                                borderRadius: 'var(--radius)'
                            }}
                        />
                        <button type="submit" className="btn btn-primary">
                            <Plus size={16} style={{ marginRight: '0.5rem' }} /> Add
                        </button>
                    </form>
                </div>

                <div className="card">
                    <h3>Current Menu Items</h3>
                    <div style={{ marginTop: '1rem' }}>
                        {items.map(item => (
                            <div key={item.id} className="flex-between" style={{ padding: '0.75rem 0', borderBottom: '1px solid #eee' }}>
                                <div className="flex-between" style={{ gap: '1rem' }}>
                                    <img src={item.image} alt={item.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                                    <span>{item.name}</span>
                                </div>
                                <span>{item.votes} votes</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
