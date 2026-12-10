import { BadRequestException } from '../exceptions/index.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES = ['student', 'teacher'];

export function validateRegisterInput(body) {
  const { name, email, password, role } = body || {};
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanPassword = typeof password === 'string' ? password : '';
  const cleanRole = role ? String(role).trim().toLowerCase() : 'student';

  if (!cleanName) {
    throw new BadRequestException('Full name is required');
  }
  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    throw new BadRequestException('A valid email address is required');
  }
  if (!cleanPassword || cleanPassword.length < 4) {
    throw new BadRequestException('Password must be at least 4 characters');
  }
  if (!VALID_ROLES.includes(cleanRole)) {
    throw new BadRequestException('Invalid role specified');
  }

  return {
    name: cleanName,
    email: cleanEmail,
    password: cleanPassword,
    role: cleanRole
  };
}

export function validateLoginInput(body) {
  const { email, password } = body || {};
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanPassword = typeof password === 'string' ? password : '';

  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    throw new BadRequestException('A valid email address is required');
  }
  if (!cleanPassword) {
    throw new BadRequestException('Password is required');
  }

  return {
    email: cleanEmail,
    password: cleanPassword
  };
}
