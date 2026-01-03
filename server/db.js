import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

let dbInstance = null;

// Sample food items for rotation
const SAMPLE_ITEMS = [
    { name: 'Biryani', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=500&q=60' },
    { name: 'Dosa', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=500&q=60' },
    { name: 'Fried Rice', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=500&q=60' },
    { name: 'Pizza', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=60' },
    { name: 'Burger', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=60' },
    { name: 'Pasta', image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81111?auto=format&fit=crop&w=500&q=60' },
];

export async function getDB() {
    if (dbInstance) return dbInstance;

    dbInstance = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    // Enable foreign keys
    await dbInstance.exec('PRAGMA foreign_keys = ON');

    // Create tables
    await dbInstance.exec(`
        CREATE TABLE IF NOT EXISTS food_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            votes INTEGER DEFAULT 0,
            image TEXT,
            active BOOLEAN DEFAULT 1,
            last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `);

    // Create a table to track when the last reset occurred
    await dbInstance.exec(`
        CREATE TABLE IF NOT EXISTS system_settings (
            id INTEGER PRIMARY KEY,
            last_reset TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `);

    // Initialize system settings if not exists
    await dbInstance.run('INSERT OR IGNORE INTO system_settings (id) VALUES (1)');

    // Seed initial data if empty
    const count = await dbInstance.get('SELECT COUNT(*) as count FROM food_items');
    if (count.count === 0) {
        await resetFoodItems();
    }

    return dbInstance;
}

export async function resetFoodItems() {
    const db = await getDB();
    
    // Get random 3 items from SAMPLE_ITEMS
    const shuffled = [...SAMPLE_ITEMS].sort(() => 0.5 - Math.random());
    const selectedItems = shuffled.slice(0, 3);

    // Start transaction
    await db.exec('BEGIN TRANSACTION');
    
    try {
        // Clear existing active items
        await db.run('DELETE FROM food_items');
        
        // Insert new items
        for (const item of selectedItems) {
            await db.run(
                'INSERT INTO food_items (name, votes, image, active, last_updated) VALUES (?, 0, ?, 1, CURRENT_TIMESTAMP)',
                [item.name, item.image]
            );
        }
        
        // Update last reset time
        await db.run('UPDATE system_settings SET last_reset = CURRENT_TIMESTAMP WHERE id = 1');
        
        // Commit transaction
        await db.exec('COMMIT');
        return true;
    } catch (error) {
        await db.exec('ROLLBACK');
        console.error('Error resetting food items:', error);
        return false;
    }
}

export async function shouldResetItems() {
    const db = await getDB();
    const result = await db.get(
        'SELECT last_reset, (julianday(CURRENT_TIMESTAMP) - julianday(last_reset)) * 24 as hours_since_reset FROM system_settings WHERE id = 1'
    );
    
    // Reset if it's been more than 24 hours since last reset
    return result && result.hours_since_reset >= 24;
}
