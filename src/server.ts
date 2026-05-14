import { buildApp } from '@/app';
import { config } from '@/config';
import { closePool } from '@/lib/db';
import logger from '@/lib/logger';

const app = buildApp();

const server = app.listen(config.PORT, () => {
  logger.info({ port: config.PORT, env: config.NODE_ENV }, 'Server started');
});

function shutdown(signal: string): void {
  logger.info({ signal }, 'Shutdown signal received');
  server.close(async () => {
    await closePool();
    logger.info('Server closed');
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
