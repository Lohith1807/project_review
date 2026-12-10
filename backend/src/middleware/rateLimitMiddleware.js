import mongoose from 'mongoose';
import RateLimit from '../models/RateLimit.js';
import { TooManyRequestsException } from '../exceptions/index.js';

const mongoRateLimitStore = {
  isReady() {
    return mongoose.connection.readyState === 1;
  },
  async increment(key, resetAt) {
    const doc = await RateLimit.findOneAndUpdate(
      { key },
      { $inc: { count: 1 }, $setOnInsert: { resetAt } },
      { upsert: true, new: true }
    );
    return doc.count;
  }
};

export function createRateLimiter({
  scope = 'global',
  windowMs,
  max,
  message,
  store = mongoRateLimitStore
} = {}) {
  return async function rateLimiter(req, res, next) {
    if (process.env.DISABLE_RATE_LIMIT === 'true') {
      return next();
    }
    if (store === mongoRateLimitStore && (process.env.NODE_ENV === 'test' || !store.isReady())) {
      return next();
    }

    try {
      const now = Date.now();
      const windowBucket = Math.floor(now / windowMs);
      const resetAtMs = (windowBucket + 1) * windowMs;
      const ip = req.ip || req.socket?.remoteAddress || 'unknown';
      const key = `${scope}:${ip}:${windowBucket}`;

      const count = await store.increment(key, new Date(resetAtMs));
      if (count > max) {
        res.setHeader('Retry-After', String(Math.max(1, Math.ceil((resetAtMs - now) / 1000))));
        return next(new TooManyRequestsException(message));
      }

      return next();
    } catch {
      // Fail open if store experiences transient error so API availability is preserved
      return next();
    }
  };
}
