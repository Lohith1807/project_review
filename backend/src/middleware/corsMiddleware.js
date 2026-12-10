import cors from 'cors';
import { ENV } from '../config/env.js';
import { ForbiddenException } from '../exceptions/index.js';

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1']);
const LOCAL_ORIGIN_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

export const corsMiddleware = cors((req, callback) => {
  const isLocalServer = LOCAL_HOSTNAMES.has(req.hostname) || ENV.NODE_ENV !== 'production';

  callback(null, {
    origin(origin, originCallback) {
      if (!origin) return originCallback(null, true);
      if (ENV.ALLOWED_ORIGINS.length === 0) {
        return originCallback(null, true);
      }
      if (ENV.ALLOWED_ORIGINS.includes(origin)) {
        return originCallback(null, true);
      }
      if (isLocalServer && LOCAL_ORIGIN_REGEX.test(origin)) {
        return originCallback(null, true);
      }
      return originCallback(new ForbiddenException(`CORS origin not allowed: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Content-Disposition']
  });
});
