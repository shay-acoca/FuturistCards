const mongoose = require('mongoose');
const options = require('../data/card-options.json');

const text = (max) => ({ type: String, trim: true, maxlength: max, default: '' });

const cardSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    template: { type: String, enum: options.templates, default: 'aurora' },
    theme: {
      accent: { type: String, match: /^#[0-9a-f]{6}$/i, default: options.accents[0] },
      font: { type: String, enum: options.fonts, default: 'sans' },
      layout: { type: String, enum: options.layouts, default: 'left' },
    },
    profile: {
      fullName: { type: String, required: true, trim: true, maxlength: 80 },
      title: text(80),
      company: text(80),
      bio: text(280),
      location: text(80),
      avatarUrl: text(500),
    },
    contact: {
      email: text(254),
      phone: text(24),
      website: text(300),
    },
    socials: {
      linkedin: text(60),
      github: text(60),
      x: text(60),
      instagram: text(60),
    },
    // `link`: anyone with the URL can open it. `private`: only the owner.
    visibility: { type: String, enum: options.visibility, default: 'link' },
    views: { type: Number, default: 0, min: 0 },
    isShowcase: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false },
    expiresAt: { type: Date, default: null },
  },
  // A new collection: version 1 cards had another shape and stay untouched in `cards`.
  { timestamps: true, collection: 'cards_v2' }
);

cardSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
cardSchema.index({ isShowcase: 1, updatedAt: -1 });

// What anyone holding the link may see: no owner id, no internal flags.
cardSchema.methods.toPublic = function toPublic() {
  return {
    slug: this.slug,
    template: this.template,
    theme: this.theme,
    profile: this.profile,
    contact: this.contact,
    socials: this.socials,
    views: this.views,
    isShowcase: this.isShowcase,
    updatedAt: this.updatedAt,
  };
};

// What the owner sees in the studio and dashboard.
cardSchema.methods.toOwner = function toOwner() {
  return {
    ...this.toPublic(),
    id: String(this._id),
    visibility: this.visibility,
    isDemo: this.isDemo,
    expiresAt: this.expiresAt,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('Card', cardSchema);
