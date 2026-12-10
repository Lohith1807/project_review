import { authService } from '../services/authService.js';
import { validateLoginInput, validateRegisterInput } from '../validators/authValidator.js';

export const authController = {
  async register(req, res, next) {
    try {
      const input = validateRegisterInput(req.body);
      const result = await authService.register(input);
      return res.status(201).json(result);
    } catch (error) {
      return next(error);
    }
  },

  async login(req, res, next) {
    try {
      const input = validateLoginInput(req.body);
      const result = await authService.login(input);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  },

  async getMe(req, res, next) {
    try {
      const user = await authService.getProfile(req.user._id);
      return res.status(200).json(user);
    } catch (error) {
      return next(error);
    }
  }
};
