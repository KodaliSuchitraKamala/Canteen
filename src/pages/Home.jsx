import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Card } from '../components/Card';
import { Navbar } from '../components/Navbar';

export default function Home() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            // Check if already voted
            if (api.hasVoted()) {
                navigate('/thank-you');
                return;
            }
            try {
                console.log('Fetching items...');
                const data = await api.getItems();
                console.log('Items received:', data);
                
                // Log each item's image URL
                if (data && data.length > 0) {
                    data.forEach((item, index) => {
                        console.log(`Item ${index + 1}:`, {
                            name: item.name,
                            image: item.image,
                            id: item.id
                        });
                    });
                }
                
                setItems(data);
            } catch (error) {
                console.error('Error loading items:', error);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [navigate]);

    const handleVote = async (id) => {
        try {
            await api.vote(id);
            navigate('/results');
        } catch (error) {
            alert(error.message);
        }
    };

    if (loading) return <div className="text-center mt-4">Loading menu...</div>;

    return (
        <div>
            <Navbar />
            <div className="container">
                <div className="text-center mb-4">
                    <h1 style={{ color: 'var(--primary-color)', fontSize: '2.5rem' }}>Today's Canteen Vote</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>You can vote only once today</p>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '2rem'
                }}>
                    {items.map(item => (
                        <Card
                            key={item.id}
                            item={item}
                            onVote={handleVote}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
