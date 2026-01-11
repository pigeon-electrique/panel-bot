// database/db.js - Configuration SQLite
const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = path.resolve(process.env.DATABASE_URL || './database/bot_panel.db')
const db = new sqlite3.Database(dbPath)

// Initialiser tables si nécessaire
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      discord_id TEXT UNIQUE,
      username TEXT,
      avatar TEXT,
      guilds TEXT, -- JSON
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)
})

module.exports = db