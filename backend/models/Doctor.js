const mongoose = require('mongoose');
module.exports = mongoose.model('Doctor', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true },
  name: { type: String, required: true, trim: true },
  specialization: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  experience: { type: Number, min: 0, default: 0 },
  fee: { type: Number, min: 0, default: 0 },
  bio: { type: String, default: '' },
  slots: { type: [String], default: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
  approved: { type: Boolean, default: true },
}, { timestamps: true }));
