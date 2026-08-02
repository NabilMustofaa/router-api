import Fastify from 'fastify';
import dotenv from 'dotenv';
import apiRoutes from './api/routes.js';

dotenv.config();

const fastify = Fastify({
  logger: true,
});

// Register API routes
fastify.register(apiRoutes);

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const start = async () => {
  try {
    await fastify.listen({ port: PORT, host: HOST });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
export default fastify;
