import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

let dbInstance = null;

export async function getDB() {
    if (dbInstance) return dbInstance;

    dbInstance = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS food_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      votes INTEGER DEFAULT 0,
      image TEXT
    );
  `);

    // Seed data if empty
    const count = await dbInstance.get('SELECT COUNT(*) as count FROM food_items');
    if (count.count === 0) {
        await dbInstance.run(`INSERT INTO food_items (name, votes, image) VALUES ('Biryani', 45, 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=500&q=60')`);
        await dbInstance.run(`INSERT INTO food_items (name, votes, image) VALUES ('Dosa', 20, '/assets/dosa.png')`);
        await dbInstance.run(`INSERT INTO food_items (name, votes, image) VALUES ('Fried Rice', 10, '/assets/fried-rice.png')`);
    }

    return dbInstance;
}
