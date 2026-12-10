import mongoose from 'mongoose';

const rateLimitSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true
  },
  count: {
    type: Number,
    default: 0
  },
  resetAt: {
    type: Date,
    required: true
  }
});

// Automatically purge expired window documents in MongoDB
rateLimitSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

const RateLimit = mongoose.model('RateLimit', rateLimitSchema);
export default RateLimit;
