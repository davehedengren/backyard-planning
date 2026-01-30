import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
const db = new Database(join(__dirname, 'database.sqlite'));

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS polygons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    points TEXT NOT NULL,
    color TEXT DEFAULT '#3b82f6',
    created_by INTEGER REFERENCES users(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    polygon_id INTEGER REFERENCES polygons(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Initialize default scale setting if not exists
// Based on reference_line.png: 281.10 ft reference line
// Measured pixel length approximately 1685 pixels
// pixels_per_foot = 1685 / 281.10 ≈ 5.994
const defaultScale = db.prepare('SELECT value FROM settings WHERE key = ?').get('pixels_per_foot');
if (!defaultScale) {
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('pixels_per_foot', '5.994');
}

// API Routes

// Login - creates user if doesn't exist
app.post('/api/login', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const trimmedName = name.trim();

  // Try to find existing user
  let user = db.prepare('SELECT * FROM users WHERE name = ?').get(trimmedName);

  // Create if doesn't exist
  if (!user) {
    const result = db.prepare('INSERT INTO users (name) VALUES (?)').run(trimmedName);
    user = { id: result.lastInsertRowid, name: trimmedName };
  }

  res.json({ user });
});

// Get all polygons with notes
app.get('/api/polygons', (req, res) => {
  const polygons = db.prepare(`
    SELECT p.*, u.name as created_by_name
    FROM polygons p
    LEFT JOIN users u ON p.created_by = u.id
    ORDER BY p.created_at DESC
  `).all();

  // Get notes for each polygon
  const polygonsWithNotes = polygons.map(polygon => {
    const notes = db.prepare(`
      SELECT n.*, u.name as user_name
      FROM notes n
      LEFT JOIN users u ON n.user_id = u.id
      WHERE n.polygon_id = ?
      ORDER BY n.created_at ASC
    `).all(polygon.id);

    return {
      ...polygon,
      points: JSON.parse(polygon.points),
      notes
    };
  });

  res.json(polygonsWithNotes);
});

// Create polygon
app.post('/api/polygons', (req, res) => {
  const { name, points, color, userId } = req.body;

  if (!points || !Array.isArray(points) || points.length < 3) {
    return res.status(400).json({ error: 'At least 3 points required' });
  }

  const result = db.prepare(`
    INSERT INTO polygons (name, points, color, created_by)
    VALUES (?, ?, ?, ?)
  `).run(name || 'Unnamed area', JSON.stringify(points), color || '#3b82f6', userId);

  const polygon = db.prepare('SELECT * FROM polygons WHERE id = ?').get(result.lastInsertRowid);

  res.json({
    ...polygon,
    points: JSON.parse(polygon.points),
    notes: []
  });
});

// Update polygon
app.put('/api/polygons/:id', (req, res) => {
  const { id } = req.params;
  const { name, points, color } = req.body;

  const existing = db.prepare('SELECT * FROM polygons WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Polygon not found' });
  }

  db.prepare(`
    UPDATE polygons
    SET name = ?, points = ?, color = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    name ?? existing.name,
    points ? JSON.stringify(points) : existing.points,
    color ?? existing.color,
    id
  );

  const polygon = db.prepare('SELECT * FROM polygons WHERE id = ?').get(id);
  const notes = db.prepare(`
    SELECT n.*, u.name as user_name
    FROM notes n
    LEFT JOIN users u ON n.user_id = u.id
    WHERE n.polygon_id = ?
  `).all(id);

  res.json({
    ...polygon,
    points: JSON.parse(polygon.points),
    notes
  });
});

// Delete polygon
app.delete('/api/polygons/:id', (req, res) => {
  const { id } = req.params;

  const existing = db.prepare('SELECT * FROM polygons WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Polygon not found' });
  }

  db.prepare('DELETE FROM polygons WHERE id = ?').run(id);
  res.json({ success: true });
});

// Add note to polygon
app.post('/api/polygons/:id/notes', (req, res) => {
  const { id } = req.params;
  const { content, userId } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Content is required' });
  }

  const polygon = db.prepare('SELECT * FROM polygons WHERE id = ?').get(id);
  if (!polygon) {
    return res.status(404).json({ error: 'Polygon not found' });
  }

  const result = db.prepare(`
    INSERT INTO notes (polygon_id, user_id, content)
    VALUES (?, ?, ?)
  `).run(id, userId, content.trim());

  const note = db.prepare(`
    SELECT n.*, u.name as user_name
    FROM notes n
    LEFT JOIN users u ON n.user_id = u.id
    WHERE n.id = ?
  `).get(result.lastInsertRowid);

  res.json(note);
});

// Update note
app.put('/api/notes/:id', (req, res) => {
  const { id } = req.params;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Content is required' });
  }

  const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Note not found' });
  }

  db.prepare('UPDATE notes SET content = ? WHERE id = ?').run(content.trim(), id);

  const note = db.prepare(`
    SELECT n.*, u.name as user_name
    FROM notes n
    LEFT JOIN users u ON n.user_id = u.id
    WHERE n.id = ?
  `).get(id);

  res.json(note);
});

// Delete note
app.delete('/api/notes/:id', (req, res) => {
  const { id } = req.params;

  const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Note not found' });
  }

  db.prepare('DELETE FROM notes WHERE id = ?').run(id);
  res.json({ success: true });
});

// Get settings
app.get('/api/settings', (req, res) => {
  const settings = db.prepare('SELECT * FROM settings').all();
  const settingsObj = {};
  settings.forEach(s => {
    settingsObj[s.key] = s.value;
  });
  res.json(settingsObj);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
