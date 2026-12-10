import express from 'express';
import { ENV } from './config/env.js';
import { corsMiddleware } from './middleware/corsMiddleware.js';
import { securityHeadersMiddleware } from './middleware/securityHeadersMiddleware.js';
import { requestLoggerMiddleware } from './middleware/requestLoggerMiddleware.js';
import { createRateLimiter } from './middleware/rateLimitMiddleware.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';
import { registerRoutes } from './routes/index.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(securityHeadersMiddleware);
  app.use(corsMiddleware);
  app.use(requestLoggerMiddleware);
  app.use(createRateLimiter({
    scope: 'global',
    windowMs: ENV.RATE_LIMIT_WINDOW_MS,
    max: ENV.RATE_LIMIT_MAX,
    message: 'Too many requests, please try again later'
  }));

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  registerRoutes(app);

  app.use('/api', notFoundHandler);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
