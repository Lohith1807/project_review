import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

function getJwtSecret() {
  if (ENV.JWT_SECRET) {
    return ENV.JWT_SECRET;
  }
  if (ENV.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production');
  }
  return 'dev_only_jwt_secret_change_in_production';
}

export function signAccessToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: ENV.JWT_EXPIRES_IN
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getJwtSecret());
}
