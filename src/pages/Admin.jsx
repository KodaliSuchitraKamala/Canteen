import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Navbar } from '../components/Navbar';
import { Trash2, Plus } from 'lucide-react';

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

    const handleReset = async () => {
        if (window.confirm('Are you sure you want to reset all votes?')) {
            await api.resetVotes();
            load();
        }
    };

    return (
        <div>
            <Navbar />
            <div className="container">
                <div className="flex-between mb-4">
                    <h1>Admin Dashboard</h1>
                    <button onClick={handleReset} className="btn btn-danger" style={{ background: 'var(--danger)', color: 'white' }}>
                        <Trash2 size={16} style={{ marginRight: '0.5rem' }} /> Reset Votes
                    </button>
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
