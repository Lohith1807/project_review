import User from '../models/User.js';

export const userRepository = {
  async findByEmail(email) {
    return User.findOne({ email: String(email).trim().toLowerCase() });
  },

  async findByIdWithoutPassword(id) {
    return User.findById(id).select('-password');
  },

  async createUser(userData) {
    return User.create(userData);
  }
};
