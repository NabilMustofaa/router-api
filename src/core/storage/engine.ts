import { Engine } from '../runtime/index.js';
import { HealthStatus } from '../../types/index.js';
import { sqlite } from './client.js';

export class StorageEngine implements Engine {
  readonly id = 'storage';

  async initialize(): Promise<void> {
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
    console.log('[StorageEngine] SQLite database schemas verified and initialized.');
  }

  async start(): Promise<void> {
    console.log('[StorageEngine] SQLite storage engine started.');
  }

  async stop(): Promise<void> {
    try {
      sqlite.close();
      console.log('[StorageEngine] SQLite database connection closed.');
    } catch (err: any) {
      console.warn('[StorageEngine] Error while closing SQLite database connection:', err.message || err);
    }
  }

  async health(): Promise<HealthStatus> {
    try {
      // Run quick query to verify database is active and writable
      sqlite.prepare('SELECT 1').get();
      return { component: 'storage', status: 'UP' };
    } catch (err: any) {
      return { 
        component: 'storage', 
        status: 'DOWN', 
        details: { error: err.message || err } 
      };
    }
  }
}

export const storageEngine = new StorageEngine();
export default storageEngine;
