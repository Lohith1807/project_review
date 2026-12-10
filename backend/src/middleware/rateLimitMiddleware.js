import { TooManyRequestsException } from '../exceptions/index.js';

export function createRateLimiter({ windowMs, max, message } = {}) {
  const hits = new Map();

  return function rateLimiter(req, res, next) {
    if (process.env.NODE_ENV === 'test' || process.env.DISABLE_RATE_LIMIT === 'true') {
      return next();
    }

    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const record = hits.get(key);

    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      if (hits.size > 5000) {
        for (const [entryKey, entryVal] of hits.entries()) {
          if (now > entryVal.resetAt) hits.delete(entryKey);
        }
      }
      return next();
    }

    record.count += 1;
    if (record.count > max) {
      res.setHeader('Retry-After', String(Math.ceil((record.resetAt - now) / 1000)));
      return next(new TooManyRequestsException(message));
    }

    return next();
  };
}
