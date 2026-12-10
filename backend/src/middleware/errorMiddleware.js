import multer from 'multer';
import { AppError, BadRequestException, NotFoundException } from '../exceptions/index.js';
import { ENV } from '../config/env.js';
import { logger } from '../utils/logger.js';

export function notFoundHandler(_req, _res, next) {
  next(new NotFoundException('API endpoint not found'));
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      code: err.code,
      ...err.extra
    });
  }

  if (err instanceof multer.MulterError) {
    const badReq = new BadRequestException(err.message, 'UPLOAD_ERROR');
    return res.status(badReq.statusCode).json({
      message: badReq.message,
      code: badReq.code
    });
  }

  if (err instanceof SyntaxError && err.status === 400) {
    const badReq = new BadRequestException('Invalid JSON payload', 'INVALID_JSON');
    return res.status(badReq.statusCode).json({
      message: badReq.message,
      code: badReq.code
    });
  }

  if (err?.name === 'ValidationError' || err?.name === 'CastError') {
    const badReq = new BadRequestException(err.message, 'VALIDATION_ERROR');
    return res.status(badReq.statusCode).json({
      message: badReq.message,
      code: badReq.code
    });
  }

  logger.error(`Unhandled error on ${req.method} ${req.originalUrl}`, {
    message: err?.message,
    stack: ENV.NODE_ENV !== 'production' ? err?.stack : undefined
  });

  const statusCode = err?.statusCode || 500;
  return res.status(statusCode).json({
    message: err?.message || 'Internal Server Error',
    ...(ENV.NODE_ENV !== 'production' && err?.stack ? { stack: err.stack } : {})
  });
}
