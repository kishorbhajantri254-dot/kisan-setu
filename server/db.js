import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DATABASE_PATH || path.join(dataDir, 'kisansetu.sqlite');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL CHECK (role IN ('farmer', 'buyer', 'admin')),
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE,
      email TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      district TEXT NOT NULL,
      village_or_city TEXT DEFAULT '',
      business_name TEXT DEFAULT '',
      business_type TEXT DEFAULT '',
      preferred_lang TEXT NOT NULL DEFAULT 'en',
      verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crops (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      name_mr TEXT NOT NULL,
      category TEXT NOT NULL,
      category_mr TEXT NOT NULL,
      base_price_qtl INTEGER NOT NULL,
      unit_default TEXT NOT NULL DEFAULT 'quintal',
      description TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS markets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      name_mr TEXT NOT NULL,
      district TEXT NOT NULL,
      code TEXT NOT NULL,
      has_arrivals INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS price_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      crop_id TEXT NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
      market_id TEXT NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
      price_date TEXT NOT NULL,
      min_price REAL NOT NULL,
      modal_price REAL NOT NULL,
      max_price REAL NOT NULL,
      source TEXT NOT NULL DEFAULT 'Sample data (demonstration)',
      verified INTEGER NOT NULL DEFAULT 1,
      entered_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (crop_id, market_id, price_date)
    );

    CREATE INDEX IF NOT EXISTS idx_price_crop_date ON price_records(crop_id, price_date);
    CREATE INDEX IF NOT EXISTS idx_price_market_date ON price_records(market_id, price_date);

    CREATE TABLE IF NOT EXISTS arrival_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      crop_id TEXT NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
      market_id TEXT NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
      arrival_date TEXT NOT NULL,
      quantity_qtl REAL NOT NULL,
      source TEXT NOT NULL DEFAULT 'Sample data (demonstration)',
      verified INTEGER NOT NULL DEFAULT 1,
      entered_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (crop_id, market_id, arrival_date)
    );

    CREATE INDEX IF NOT EXISTS idx_arrival_crop_date ON arrival_records(crop_id, arrival_date);
    CREATE INDEX IF NOT EXISTS idx_arrival_market_date ON arrival_records(market_id, arrival_date);

    CREATE TABLE IF NOT EXISTS listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      crop_id TEXT NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
      quantity_qtl REAL NOT NULL,
      grade TEXT NOT NULL DEFAULT 'A' CHECK (grade IN ('A', 'B', 'C')),
      expected_price_qtl REAL NOT NULL,
      district TEXT NOT NULL,
      harvest_date TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'matched', 'sold', 'paused')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS requirements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      buyer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      crop_id TEXT NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
      quantity_qtl REAL NOT NULL,
      grade_min TEXT NOT NULL DEFAULT 'B' CHECK (grade_min IN ('A', 'B', 'C')),
      max_price_qtl REAL NOT NULL,
      district TEXT NOT NULL,
      needed_by TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'fulfilled', 'paused')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      listing_id INTEGER REFERENCES listings(id) ON DELETE SET NULL,
      requirement_id INTEGER REFERENCES requirements(id) ON DELETE SET NULL,
      crop_id TEXT NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
      offered_price_qtl REAL,
      quantity_qtl REAL,
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

initSchema();
