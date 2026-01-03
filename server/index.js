import express from 'express';
import cors from 'cors';
import { getDB, resetFoodItems, shouldResetItems } from './db.js';

const app = express();
const PORT = 5001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Canteen Voting API is running. Access endpoints at /api/items');
});

// Test endpoint to check food items data
app.get('/api/test/items', async (req, res) => {
    try {
        const db = await getDB();
        const items = await db.all('SELECT * FROM food_items');
        res.json({
            success: true,
            count: items.length,
            items: items.map(item => ({
                id: item.id,
                name: item.name,
                image: item.image,
                votes: item.votes
            }))
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Test endpoint to check database content
app.get('/api/test/db', async (req, res) => {
    try {
        const db = await getDB();
        
        // Check tables
        const tables = await db.all("SELECT name FROM sqlite_master WHERE type='table'");
        
        // Get data from each table
        const data = {};
        for (const table of tables) {
            try {
                data[table.name] = await db.all(`SELECT * FROM ${table.name}`);
            } catch (err) {
                data[table.name] = { error: err.message };
            }
        }
        
        res.json({
            status: 'Server is running',
            database: './database.sqlite',
            tables: tables.map(t => t.name),
            data: data
        });
    } catch (error) {
        res.status(500).json({
            error: error.message,
            stack: error.stack
        });
    }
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

// Admin: Reset items and votes
app.post('/api/admin/reset-items', async (req, res) => {
    try {
        const db = await getDB();
        
        // Delete all existing items
        await db.run('DELETE FROM food_items');
        
        // List of food items with direct image URLs
        const foodItems = [
            { 
                name: 'Pizza', 
                image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80'
            },
            { 
                name: 'Burger', 
                image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80'
            },
            { 
                name: 'Pasta', 
                image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81111?w=500&auto=format&fit=crop&q=80'
            },
            { 
                name: 'Salad', 
                image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=500&auto=format&fit=crop&q=80'
            },
            { 
                name: 'Sushi', 
                image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&auto=format&fit=crop&q=80'
            },
            { 
                name: 'Tacos', 
                image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop&q=80'
            },
            { 
                name: 'Sushi Platter', 
                image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&auto=format&fit=crop&q=80'
            },
            { 
                name: 'Pancakes', 
                image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=500&auto=format&fit=crop&q=80'
            }
        ];
        
        // Shuffle and pick 3 unique items
        const shuffled = [...foodItems].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 3);
        
        // Insert new items with high-quality images
        for (const item of selected) {
            await db.run(
                'INSERT INTO food_items (name, votes, image) VALUES (?, 0, ?)',
                [item.name, item.image]
            );
        }
        
        // Get updated list
        const items = await db.all('SELECT * FROM food_items');
        res.json(items);
    } catch (error) {
        console.error('Error resetting items:', error);
        res.status(500).json({ 
            error: 'Failed to reset items',
            details: error.message 
        });
    }
});

// Check for daily reset on server start and then every hour
async function checkAndResetItems() {
    try {
        const needsReset = await shouldResetItems();
        if (needsReset) {
            console.log('Performing daily reset of food items...');
            await resetFoodItems();
            console.log('Daily reset completed');
        }
    } catch (error) {
        console.error('Error during daily reset check:', error);
    }
}

// Initial check
checkAndResetItems();

// Check every hour
setInterval(checkAndResetItems, 60 * 60 * 1000);

// Manual reset endpoint (for testing)
app.post('/api/admin/reset-items', async (req, res) => {
    try {
        await resetFoodItems();
        const db = await getDB();
        const items = await db.all('SELECT * FROM food_items');
        res.json({ success: true, items });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get current reset status
app.get('/api/status', async (req, res) => {
    try {
        const db = await getDB();
        const status = await db.get('SELECT last_reset FROM system_settings WHERE id = 1');
        res.json({ lastReset: status.last_reset });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update the /api/items endpoint to check for reset on each request
app.get('/api/items', async (req, res) => {
    try {
        await checkAndResetItems();
        const db = await getDB();
        const items = await db.all('SELECT * FROM food_items');
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
