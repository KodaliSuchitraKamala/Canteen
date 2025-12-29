import dosaImg from '../assets/dosa.png';
import riceImg from '../assets/fried-rice.png';

const BASE_URL = 'http://localhost:5001/api';

// Helper to handle local images for seeded data
const processItems = (items) => {
    return items.map(item => {
        if (item.name === 'Dosa' && item.image === '/assets/dosa.png') {
            return { ...item, image: dosaImg };
        }
        if (item.name === 'Fried Rice' && item.image === '/assets/fried-rice.png') {
            return { ...item, image: riceImg };
        }
        return item;
    });
};

export const api = {
    getItems: async () => {
        const response = await fetch(`${BASE_URL}/items`);
        if (!response.ok) throw new Error('Failed to fetch items');
        const data = await response.json();
        return processItems(data);
    },

    vote: async (itemId) => {
        // Optimistic check (still enforced by server/ui logic, but good for UX)
        if (localStorage.getItem('has_voted')) {
            throw new Error("You have already voted today!");
        }

        const response = await fetch(`${BASE_URL}/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: itemId })
        });

        if (!response.ok) throw new Error('Vote failed');

        localStorage.setItem('has_voted', 'true');
        const data = await response.json();
        return processItems(data);
    },

    addItem: async (name) => {
        const response = await fetch(`${BASE_URL}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });
        if (!response.ok) throw new Error('Failed to add item');
        const data = await response.json();
        return processItems(data);
    },

    resetVotes: async () => {
        const response = await fetch(`${BASE_URL}/reset`, {
            method: 'POST'
        });
        if (!response.ok) throw new Error('Failed to reset votes');
        const data = await response.json();
        return processItems(data);
    },

    hasVoted: () => {
        // Simple client-side check. 
        // For a real app, this should be checked by backend via IP or Auth.
        return !!localStorage.getItem('has_voted');
    }
};
