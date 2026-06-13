const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '..', 'data.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS editors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS stories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      storyteller_name TEXT NOT NULL,
      storyteller_age INTEGER,
      origin_province TEXT NOT NULL,
      origin_city TEXT,
      village_location TEXT NOT NULL,
      village_name TEXT,
      theme TEXT,
      content TEXT NOT NULL,
      media_urls TEXT DEFAULT '[]',
      research_notes TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      submitter_name TEXT,
      submitter_contact TEXT,
      views INTEGER DEFAULT 0,
      likes INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      published_at DATETIME
    );

    CREATE TABLE IF NOT EXISTS exhibitions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      intro_text TEXT,
      cover_color TEXT DEFAULT '#8B5A2B',
      sort_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS exhibition_stories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exhibition_id INTEGER NOT NULL,
      story_id INTEGER NOT NULL,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (exhibition_id) REFERENCES exhibitions(id) ON DELETE CASCADE,
      FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE,
      UNIQUE(exhibition_id, story_id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      story_id INTEGER NOT NULL,
      author_name TEXT NOT NULL,
      content TEXT NOT NULL,
      is_approved INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_stories_status ON stories(status);
    CREATE INDEX IF NOT EXISTS idx_stories_origin ON stories(origin_province);
    CREATE INDEX IF NOT EXISTS idx_stories_theme ON stories(theme);
    CREATE INDEX IF NOT EXISTS idx_comments_story ON comments(story_id);
  `);

  const editorCount = db.prepare('SELECT COUNT(*) as count FROM editors').get().count;
  if (editorCount === 0) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO editors (username, password_hash) VALUES (?, ?)').run('admin', hash);
    console.log('默认编辑账号已创建: admin / admin123');
  }
}

module.exports = { db, initDb };
