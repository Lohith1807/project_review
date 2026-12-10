import mongoose from 'mongoose';
import { ENV } from './env.js';
import { logger } from '../utils/logger.js';

let connectionPromise = null;

export async function connectDatabase() {
  if (!ENV.MONGODB_URI) {
    logger.warn('MONGODB_URI not set - database features will be unavailable');
    return null;
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    logger.info('Connecting to MongoDB...');
    connectionPromise = mongoose.connect(ENV.MONGODB_URI, {
      maxPoolSize: 50,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000
    })
      .then((conn) => {
        logger.info('Connected to MongoDB Atlas');
        return conn.connection;
      })
      .catch((err) => {
        connectionPromise = null;
        logger.error('MongoDB Connection Error', { message: err.message });
        throw err;
      });
  }

  return connectionPromise;
}

export async function disconnectDatabase() {
  connectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
