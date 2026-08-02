import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3000,
  host: process.env.HOST || '0.0.0.0',
  databaseUrl: process.env.DATABASE_URL || 'sqlite.db',
  groqApiKey: process.env.GROQ_API_KEY || '',
  openrouterApiKey: process.env.OPENROUTER_API_KEY || '',
  ollamaHost: process.env.OLLAMA_HOST || (process.env.IS_DOCKER === 'true' ? 'http://host.docker.internal:11434' : 'http://127.0.0.1:11434'),
  routerApiKey: process.env.ROUTER_API_KEY || '',
};

export interface UpstreamModel {
  providerId: 'groq' | 'openrouter' | 'ollama';
  upstreamModelId: string;
  priority: number;
}

export interface ModelMapping {
  id: string;
  upstream: UpstreamModel[];
}

export const modelMappings: ModelMapping[] = [
  {
    id: 'deepseek-r1',
    upstream: [
      { providerId: 'groq', upstreamModelId: 'deepseek-r1-distill-llama-70b', priority: 10 },
      { providerId: 'openrouter', upstreamModelId: 'deepseek/deepseek-r1:free', priority: 5 },
      { providerId: 'ollama', upstreamModelId: 'deepseek-r1:8b', priority: 1 },
    ],
  },
  {
    id: 'qwen3-coder',
    upstream: [
      { providerId: 'openrouter', upstreamModelId: 'qwen/qwen-2.5-7b-instruct:free', priority: 10 },
      { providerId: 'ollama', upstreamModelId: 'qwen2.5-coder', priority: 5 },
    ],
  },
  {
    id: 'llama-3-8b',
    upstream: [
      { providerId: 'groq', upstreamModelId: 'llama-3.1-8b-instant', priority: 10 },
      { providerId: 'openrouter', upstreamModelId: 'openrouter/free', priority: 5 },
      { providerId: 'ollama', upstreamModelId: 'llama3:8b', priority: 1 },
    ],
  },
  {
    id: 'gemini-2.5-flash',
    upstream: [
      { providerId: 'openrouter', upstreamModelId: 'google/gemini-2.5-flash', priority: 10 },
    ],
  },
  {
    id: 'text-embedding-3-small',
    upstream: [
      { providerId: 'ollama', upstreamModelId: 'nomic-embed-text', priority: 10 },
    ],
  },
];

const __dirname = fileURLToPath(new URL('.', import.meta.url));
export const rules = JSON.parse(readFileSync(join(__dirname, 'rules.json'), 'utf8')) as {
  coding: string[];
  reasoning: string[];
  vision: string[];
};
