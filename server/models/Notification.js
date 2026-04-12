const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farmer',
    required: [true, 'Farmer ID is required']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['harvest', 'weather', 'general'],
    default: 'general'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  icon: {
    type: String,
    default: '📢'
  },
  type: {
    type: String,
    enum: ['rain', 'heavy_rain', 'wind', 'heat', 'frost', 'storm', 'harvest_15days', 'harvest_3days', 'harvest_1day', 'harvest_today'],
    default: 'general'
  },
  relatedCropId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Crop',
    default: null
  },
  relatedCropName: {
    type: String,
    default: null
  },
  location: {
    type: String,
    default: null
  },
  isRead: {
    type: Boolean,
    default: false
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    index: { expires: 0 } // Auto-delete after expiration
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
notificationSchema.index({ farmerId: 1, createdAt: -1 });
notificationSchema.index({ farmerId: 1, isRead: 1 });
notificationSchema.index({ farmerId: 1, category: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
