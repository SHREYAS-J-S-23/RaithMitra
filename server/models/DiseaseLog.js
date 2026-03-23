const mongoose = require('mongoose');

const diseaseLogSchema = new mongoose.Schema({
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farmer',
    required: [true, 'Farmer ID is required']
  },
  cropName: {
    type: String,
    required: [true, 'Crop name is required'],
    trim: true
  },
  imageUrl: {
    type: String,
    required: [true, 'Image URL is required']
  },
  predictedDisease: {
    type: String,
    required: [true, 'Predicted disease is required'],
    trim: true
  },
  confidence: {
    type: Number,
    required: [true, 'Confidence is required'],
    min: 0,
    max: 100
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: [true, 'Severity is required']
  },
  treatment: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('DiseaseLog', diseaseLogSchema);