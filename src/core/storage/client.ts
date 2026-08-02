import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema.js';
import dotenv from 'dotenv';

dotenv.config();

const dbPath = process.env.DATABASE_URL || 'sqlite.db';
export const sqlite = new Database(dbPath);

// Enable WAL mode for better performance with concurrent reads/writes
sqlite.pragma('journal_mode = WAL');

export const db = drizzle(sqlite, { schema });
export type DbClient = typeof db;
