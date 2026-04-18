const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const tokenSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  token: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 }, // TTL index — auto-delete expired tokens
  },
}, {
  timestamps: true,
});

tokenSchema.index({ user: 1 });

// Hash token before saving
tokenSchema.pre('save', async function (next) {
  if (!this.isModified('token')) return next();
  const salt = await bcrypt.genSalt(10);
  this.token = await bcrypt.hash(this.token, salt);
  next();
});

// Compare token
tokenSchema.methods.compareToken = async function (candidateToken) {
  return await bcrypt.compare(candidateToken, this.token);
};

const Token = mongoose.model('Token', tokenSchema);

module.exports = Token;
