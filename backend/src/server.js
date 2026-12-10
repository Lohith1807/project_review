import http from 'node:http';
import https from 'node:https';
import { ENV, assertProductionSecrets } from './config/env.js';
import { connectDatabase } from './config/database.js';
import { createApp } from './app.js';
import { logger } from './utils/logger.js';

assertProductionSecrets();

const app = createApp();

connectDatabase().catch((err) => {
  logger.error('Initial database connection failed', { message: err.message });
});

// Optional Render free-tier keep-alive ping (configured via BACKEND_URL)
function startKeepAlive() {
  const url = ENV.BACKEND_URL;
  if (!url || !url.includes('render.com')) return;

  const client = url.startsWith('https') ? https : http;
  setInterval(() => {
    client.get(`${url}/api/health`, (res) => {
      if (res.statusCode === 200) {
        logger.info('Keep-alive ping succeeded');
      }
      res.resume();
    }).on('error', (err) => {
      logger.warn('Keep-alive ping failed', { message: err.message });
    });
  }, 14 * 60 * 1000).unref();
}

startKeepAlive();

app.listen(ENV.PORT, '0.0.0.0', () => {
  logger.info(`Backend API server listening on port ${ENV.PORT}`);
});
