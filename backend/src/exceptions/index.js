import { AppError } from './AppError.js';

export { AppError };

export class BadRequestException extends AppError {
  constructor(message = 'Bad Request', code = 'BAD_REQUEST', extra = {}) {
    super(400, message, code, extra);
  }
}

export class UnauthorizedException extends AppError {
  constructor(message = 'Not authorized, please login', code = 'UNAUTHORIZED', extra = {}) {
    super(401, message, code, extra);
  }
}

export class ForbiddenException extends AppError {
  constructor(message = 'Forbidden', code = 'FORBIDDEN', extra = {}) {
    super(403, message, code, extra);
  }
}

export class NotFoundException extends AppError {
  constructor(message = 'Resource not found', code = 'NOT_FOUND', extra = {}) {
    super(404, message, code, extra);
  }
}

export class ConflictException extends AppError {
  constructor(message = 'Conflict', code = 'CONFLICT', extra = {}) {
    super(409, message, code, extra);
  }
}

export class TooManyRequestsException extends AppError {
  constructor(message = 'Too many requests, please try again later', code = 'RATE_LIMITED', extra = {}) {
    super(429, message, code, extra);
  }
}
