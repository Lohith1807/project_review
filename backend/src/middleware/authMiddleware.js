import { verifyAccessToken } from '../utils/jwt.js';
import { userRepository } from '../repositories/userRepository.js';
import { ForbiddenException, UnauthorizedException } from '../exceptions/index.js';

export function extractBearerToken(req) {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function createProtectMiddleware(repo = userRepository) {
  return async function protect(req, _res, next) {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        return next(new UnauthorizedException('Not authorized, please login'));
      }

      const decoded = verifyAccessToken(token);
      const user = await repo.findByIdWithoutPassword(decoded.id);
      if (!user) {
        return next(new UnauthorizedException('Account no longer exists or token is invalid'));
      }

      req.user = user;
      return next();
    } catch {
      return next(new UnauthorizedException('Token is invalid or expired'));
    }
  };
}

export const protect = createProtectMiddleware();

export function authorize(...roles) {
  return function roleGuard(req, _res, next) {
    if (!req.user) {
      return next(new UnauthorizedException('Not authorized, please login'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenException(`Role ${req.user.role} is not authorized`));
    }
    return next();
  };
}
