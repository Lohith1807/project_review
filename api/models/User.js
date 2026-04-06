import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['student', 'teacher'],
    default: 'student',
  },
}, { timestamps: true });

// Removed hashing as per requirements for direct plain-text storage
userSchema.pre('save', async function (next) {
  next();
});

// Compare password method (direct comparison)
userSchema.methods.comparePassword = function (candidatePassword) {
  return candidatePassword === this.password;
};

const User = mongoose.model('User', userSchema);
export default User;
