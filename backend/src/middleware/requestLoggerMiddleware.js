import { logger } from '../utils/logger.js';

export function requestLoggerMiddleware(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    logger.info(`${req.method} ${req.originalUrl}`, {
      status: res.statusCode,
      durationMs: Date.now() - start
    });
  });
  next();
}
