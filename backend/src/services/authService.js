import { userRepository } from '../repositories/userRepository.js';
import { signAccessToken } from '../utils/jwt.js';
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException
} from '../exceptions/index.js';

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

export function createAuthService(repo = userRepository) {
  return {
    async register({ name, email, password, role }) {
      const existing = await repo.findByEmail(email);
      if (existing) {
        throw new BadRequestException('User already exists');
      }

      const user = await repo.createUser({ name, email, password, role });
      return {
        token: signAccessToken({ id: user._id.toString(), role: user.role }),
        user: sanitizeUser(user)
      };
    },

    async login({ email, password }) {
      const user = await repo.findByEmail(email);
      if (!user || !(await user.comparePassword(password))) {
        throw new UnauthorizedException('Invalid email or password');
      }

      return {
        token: signAccessToken({ id: user._id.toString(), role: user.role }),
        user: sanitizeUser(user)
      };
    },

    async getProfile(userId) {
      const user = await repo.findByIdWithoutPassword(userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }
      return user;
    }
  };
}

export const authService = createAuthService();
