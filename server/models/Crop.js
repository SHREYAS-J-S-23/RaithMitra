const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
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
  variety: {
    type: String,
    required: [true, 'Variety is required'],
    trim: true
  },
  sowDate: {
    type: Date,
    required: [true, 'Sow date is required']
  },
  expectedHarvest: {
    type: Date,
    required: [true, 'Expected harvest date is required']
  },
  actualHarvest: {
    type: Date
  },
  area: {
    type: Number,
    required: [true, 'Area is required'],
    min: 0
  },
  season: {
    type: String,
    required: [true, 'Season is required'],
    enum: ['kharif', 'rabi', 'summer', 'zaid']
  },
  seedCost: {
    type: Number,
    default: 0,
    min: 0
  },
  fertilizerCost: {
    type: Number,
    default: 0,
    min: 0
  },
  laborCost: {
    type: Number,
    default: 0,
    min: 0
  },
  yieldKg: {
    type: Number,
    min: 0
  },
  soldPricePerKg: {
    type: Number,
    min: 0
  },
  totalIncome: {
    type: Number,
    min: 0
  },
  status: {
    type: String,
    enum: ['growing', 'active', 'planning', 'harvested', 'sold'],
    default: 'growing'
  }
}, {
  timestamps: true
});

// Calculate total cost as virtual field
cropSchema.virtual('totalCost').get(function() {
  return this.seedCost + this.fertilizerCost + this.laborCost;
});

// Calculate profit as virtual field
cropSchema.virtual('profit').get(function() {
  return this.totalIncome - this.totalCost;
});

module.exports = mongoose.model('Crop', cropSchema);