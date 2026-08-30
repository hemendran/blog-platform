const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

let SQL = null;
let db = null;

const saveDB = () => {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    const dbPath = path.join(__dirname, 'data', 'blog.db');
    fs.writeFileSync(dbPath, buffer);
  }
};

// Wrapper to provide better-sqlite3-like interface
const createDatabaseWrapper = () => ({
  prepare: (sql) => ({
    run: function(...params) {
      db.run(sql, params);
      saveDB();
      // Get last insert rowid
      const result = db.exec('SELECT last_insert_rowid() as id');
      const lastInsertRowid = result[0]?.values[0]?.[0] || null;
      return { changes: db.getRowsModified(), lastInsertRowid };
    },
    get: function(...params) {
      const stmt = db.prepare(sql);
      stmt.bind(params);
      let result = null;
      if (stmt.step()) {
        const row = stmt.getAsObject();
        result = row;
      }
      stmt.free();
      return result;
    },
    all: function(...params) {
      const stmt = db.prepare(sql);
      stmt.bind(params);
      const results = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    }
  }),
  exec: function(sql) {
    db.run(sql);
    saveDB();
  },
  pragma: function(pragma) {
    // PRAGMA commands are handled but may not have effect
    try {
      db.run(`PRAGMA ${pragma}`);
    } catch (e) {
      // Ignore pragma errors
    }
  }
});

const initDB = async () => {
  SQL = await initSqlJs();
  const dbPath = path.join(__dirname, 'data', 'blog.db');
  
  // Create data directory if it doesn't exist
  if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
  }

  // Load existing database or create new one
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Create schema
  try {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        author_id INTEGER NOT NULL,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT NOT NULL,
        post_id INTEGER NOT NULL,
        author_id INTEGER NOT NULL,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
  } catch (e) {
    // Tables might already exist
  }

  saveDB();
  return createDatabaseWrapper();
};

// Export promise that resolves to the database wrapper
module.exports = initDB();
