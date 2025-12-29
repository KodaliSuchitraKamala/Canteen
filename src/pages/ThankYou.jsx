import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { PartyPopper } from 'lucide-react';

export default function ThankYou() {
    return (
        <div>
            <Navbar />
            <div className="container flex-center" style={{ minHeight: '60vh' }}>
                <div className="card text-center" style={{ maxWidth: '400px', width: '100%' }}>
                    <div className="mb-4 flex-center" style={{ color: 'var(--success)' }}>
                        <PartyPopper size={64} />
                    </div>
                    <h2 className="mb-4">Thanks for voting!</h2>
                    <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
                        Your vote has been recorded. You can view the live results below.
                    </p>
                    <Link to="/results" className="btn btn-primary" style={{ width: '100%' }}>
                        View Results
                    </Link>
                </div>
            </div>
        </div>
    );
}
