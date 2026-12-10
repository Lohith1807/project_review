import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

function loadEnvFiles(rootDir = process.cwd()) {
  const candidates = Array.from(new Set([
    path.resolve(rootDir, '.env.local'),
    path.resolve(rootDir, '.env'),
    path.resolve(rootDir, '..', '.env.local'),
    path.resolve(rootDir, '..', '.env')
  ]));

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      dotenv.config({ path: filePath, override: false });
    }
  }
}

loadEnvFiles();

const rawOrigins = (
  process.env.FRONTEND_URL ||
  process.env.FRONTEND_URI ||
  process.env.ALLOWED_ORIGIN ||
  ''
).trim();

const allowedOrigins = rawOrigins
  ? rawOrigins.split(',').map((origin) => origin.trim()).filter(Boolean)
  : [];

export const CONFIG = {
  NODE_ENV: (process.env.NODE_ENV || 'development').trim(),
  PORT: Number(process.env.PORT) || 5000,
  JWT_EXPIRES_IN: (process.env.JWT_EXPIRES_IN || '30d').trim(),
  ALLOWED_ORIGINS: allowedOrigins,
  BACKEND_URL: (process.env.BACKEND_URL || '').trim().replace(/\/+$/, ''),
  RATE_LIMIT_WINDOW_MS: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  RATE_LIMIT_MAX: Number(process.env.RATE_LIMIT_MAX) || 300,
  AUTH_RATE_LIMIT_MAX: Number(process.env.AUTH_RATE_LIMIT_MAX) || 30,
  VERCEL: Boolean(process.env.VERCEL)
};

export const SECRETS = {
  MONGODB_URI: (process.env.MONGODB_URI || process.env.MONGO_URL || '').trim(),
  JWT_SECRET: (process.env.JWT_SECRET || '').trim(),
  CLOUDINARY_CLOUD_NAME: (process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_NAME || '').trim(),
  CLOUDINARY_API_KEY: (process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_KEY || '').trim(),
  CLOUDINARY_API_SECRET: (process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET || '').trim()
};

export const ENV = {
  ...CONFIG,
  ...SECRETS
};

export function assertProductionSecrets() {
  if (ENV.NODE_ENV === 'production' && !ENV.JWT_SECRET) {
    throw new Error('JWT_SECRET must be configured in production');
  }
}
