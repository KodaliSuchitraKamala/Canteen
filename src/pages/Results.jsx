import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Navbar } from '../components/Navbar';
import { ProgressBar } from '../components/ProgressBar';

export default function Results() {
    const [items, setItems] = useState([]);
    const [totalVotes, setTotalVotes] = useState(0);

    useEffect(() => {
        const load = async () => {
            const data = await api.getItems();
            setItems(data);
            const total = data.reduce((acc, curr) => acc + curr.votes, 0);
            setTotalVotes(total);
        };
        load();

        // Poll for updates (optional, simulates live results)
        const interval = setInterval(load, 5000);
        return () => clearInterval(interval);
    }, []);

    // Sort items by votes descending
    const sortedItems = [...items].sort((a, b) => b.votes - a.votes);

    return (
        <div>
            <Navbar />
            <div className="container">
                <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <h2 className="text-center mb-4">Live Voting Results</h2>

                    {sortedItems.map(item => (
                        <ProgressBar
                            key={item.id}
                            label={item.name}
                            count={item.votes}
                            total={totalVotes}
                        />
                    ))}

                    <div className="text-center mt-4" style={{ color: 'var(--text-secondary)' }}>
                        Total Votes: {totalVotes}
                    </div>

                    <div className="flex-center mt-4">
                        <Link to="/" className="btn btn-secondary">
                            Back
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
