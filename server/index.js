import express from 'express';
import cors from 'cors';
import { getDB } from './db.js';

const app = express();
const PORT = 5001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Canteen Voting API is running. Access endpoints at /api/items');
});

// Get all items
app.get('/api/items', async (req, res) => {
    try {
        const db = await getDB();
        const items = await db.all('SELECT * FROM food_items');
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Vote for an item
app.post('/api/vote', async (req, res) => {
    const { id } = req.body;
    try {
        const db = await getDB();
        await db.run('UPDATE food_items SET votes = votes + 1 WHERE id = ?', id);
        const updatedItems = await db.all('SELECT * FROM food_items');
        res.json(updatedItems);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// RESET votes
app.post('/api/reset', async (req, res) => {
    try {
        const db = await getDB();
        await db.run('UPDATE food_items SET votes = 0');
        const items = await db.all('SELECT * FROM food_items');
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add new item
app.post('/api/items', async (req, res) => {
    const { name } = req.body;
    try {
        const db = await getDB();
        const image = `https://source.unsplash.com/random/500x500/?food,${name}`;
        await db.run('INSERT INTO food_items (name, votes, image) VALUES (?, 0, ?)', name, image);
        const items = await db.all('SELECT * FROM food_items');
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
