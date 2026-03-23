const mongoose = require('mongoose');

const irrigationLogSchema = new mongoose.Schema({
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
  soilMoisture: {
    type: Number,
    required: [true, 'Soil moisture is required'],
    min: 0,
    max: 100
  },
  temperature: {
    type: Number,
    required: [true, 'Temperature is required']
  },
  rainfall: {
    type: Number,
    required: [true, 'Rainfall is required'],
    min: 0
  },
  recommendation: {
    type: String,
    required: [true, 'Recommendation is required'],
    trim: true
  },
  waterLiters: {
    type: Number,
    required: [true, 'Water liters is required'],
    min: 0
  },
  durationMinutes: {
    type: Number,
    required: [true, 'Duration in minutes is required'],
    min: 0
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('IrrigationLog', irrigationLogSchema);