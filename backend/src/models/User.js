import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['student', 'teacher'],
    default: 'student'
  }
}, { timestamps: true });

// Preserve existing plain-text password records while also supporting bcrypt hashes if present
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (typeof this.password === 'string' && /^\$2[aby]\$/.test(this.password)) {
    return bcrypt.compare(String(candidatePassword), this.password);
  }
  return candidatePassword === this.password;
};

const User = mongoose.model('User', userSchema);
export default User;
