import { Engine } from './index.js';
import { HealthStatus } from '../../types/index.js';
import { FastifyInstance } from 'fastify';

export class APIEngine implements Engine {
  readonly id = 'api';
  private fastify: FastifyInstance;
  private port: number;
  private host: string;

  constructor(fastify: FastifyInstance, port: number, host: string) {
    this.fastify = fastify;
    this.port = port;
    this.host = host;
  }

  async initialize(): Promise<void> {
    console.log('[APIEngine] API server engine initialized.');
  }

  async start(): Promise<void> {
    // Fastify port binding is managed here as part of the core lifecycle start hook
    await this.fastify.listen({ port: this.port, host: this.host });
  }

  async stop(): Promise<void> {
    try {
      await this.fastify.close();
      console.log('[APIEngine] Fastify HTTP server closed.');
    } catch (err: any) {
      console.warn('[APIEngine] Error while closing HTTP server:', err.message || err);
    }
  }

  async health(): Promise<HealthStatus> {
    return { component: 'api', status: 'UP' };
  }
}
