const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, select: false },
    // Accounts created by version 1 stored the bcrypt hash in `password`.
    // It is read once at login and moved to `passwordHash`.
    password: { type: String, select: false },
    // Kept so version 1 documents still validate. No route lets a client set it,
    // and no feature of this version depends on it.
    role: { type: String, enum: ['user', 'business', 'admin'], default: 'user' },
    isDemo: { type: Boolean, default: false },
    isSystem: { type: Boolean, default: false },
    // Demo visitors are removed by MongoDB's TTL monitor after this date.
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

userSchema.methods.toPublic = function toPublic() {
  return {
    id: String(this._id),
    name: this.name,
    email: this.isDemo ? null : this.email,
    isDemo: this.isDemo,
    expiresAt: this.expiresAt,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
