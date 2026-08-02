import Fastify from 'fastify';
import dotenv from 'dotenv';
import apiRoutes from './adapters/rest/routes.js';

import { runtime } from './core/runtime/index.js';
import { storageEngine } from './core/storage/engine.js';
import { providerEngine } from './core/provider/index.js';
import { routingEngine } from './core/routing/engine.js';
import { graphifyEngine } from './core/knowledge/engine.js';
import { APIEngine } from './core/runtime/api-engine.js';

dotenv.config();

const fastify = Fastify({
  logger: true,
});

// Register REST adapter API routes
fastify.register(apiRoutes);

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Register subsystem lifecycle engines in order
const apiEngine = new APIEngine(fastify, PORT, HOST);

runtime.registerEngine(storageEngine);
runtime.registerEngine(graphifyEngine);
runtime.registerEngine(providerEngine);
runtime.registerEngine(routingEngine);
runtime.registerEngine(apiEngine);

const start = async () => {
  try {
    // 1. Initialize registered engines in sequence (storage schemas, scan plugins)
    await runtime.initialize();

    // 2. Start initialized engines in sequence (provider setups, bind port listener)
    await runtime.start();
  } catch (err) {
    fastify.log.error(err, 'Runtime startup failed');
    process.exit(1);
  }
};

// Graceful LIFO shutdown sequence on system signals
const shutdown = async () => {
  fastify.log.info('[Process] Received termination signal. Gracefully stopping runtime components...');
  try {
    await runtime.stop();
    fastify.log.info('[Process] Safe stop completed successfully. Exiting.');
    process.exit(0);
  } catch (err) {
    fastify.log.error(err, '[Process] Cleanup sequence encountered errors during exit');
    process.exit(1);
  }
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

start();
export default fastify;
