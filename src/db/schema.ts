import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const requestLogs = sqliteTable('request_logs', {
  id: text('id').primaryKey(),
  timestamp: integer('timestamp').notNull(),
  model: text('model').notNull(),
  provider: text('provider').notNull(),
  latency: integer('latency').notNull(),
  duration: integer('duration').notNull(),
  promptTokens: integer('prompt_tokens').notNull(),
  completionTokens: integer('completion_tokens').notNull(),
  totalTokens: integer('total_tokens').notNull(),
  retryCount: integer('retry_count').notNull(),
  status: integer('status').notNull(),
  error: text('error'),
});

export const sessionSummaries = sqliteTable('session_summaries', {
  sessionId: text('session_id').primaryKey(),
  summary: text('summary').notNull(),
  updatedAt: integer('updated_at').notNull(),
});
