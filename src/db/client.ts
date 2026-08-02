import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema.js';
import dotenv from 'dotenv';

dotenv.config();

const dbPath = process.env.DATABASE_URL || 'sqlite.db';
const sqlite = new Database(dbPath);

// Enable WAL mode for better performance with concurrent reads/writes
sqlite.pragma('journal_mode = WAL');

// Self-healing database bootstrap (zero-dependency migrations)
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS request_logs (
    id TEXT PRIMARY KEY,
    timestamp INTEGER NOT NULL,
    model TEXT NOT NULL,
    provider TEXT NOT NULL,
    latency INTEGER NOT NULL,
    duration INTEGER NOT NULL,
    prompt_tokens INTEGER NOT NULL,
    completion_tokens INTEGER NOT NULL,
    total_tokens INTEGER NOT NULL,
    retry_count INTEGER NOT NULL,
    status INTEGER NOT NULL,
    error TEXT
  );

  CREATE TABLE IF NOT EXISTS session_summaries (
    session_id TEXT PRIMARY KEY,
    summary TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );
`);

export const db = drizzle(sqlite, { schema });
export type DbClient = typeof db;
