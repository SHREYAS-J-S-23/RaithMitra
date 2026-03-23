const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const farmerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6
  },
  village: {
    type: String,
    trim: true
  },
  district: {
    type: String,
    trim: true
  },
  state: {
    type: String,
    trim: true
  },
  landArea: {
    type: Number,
    min: 0,
    default: 1.0
  },
  soilType: {
    type: String,
    trim: true,
    default: 'red'
  },
  lat: {
    type: Number,
    default: 12.9716 // Default to Bangalore
  },
  lon: {
    type: Number,
    default: 77.5946 // Default to Bangalore
  },
  preferredLanguage: {
    type: String,
    default: 'kannada',
    enum: ['kannada', 'english', 'hindi']
  }
}, {
  timestamps: true
});

// Hash password before saving
farmerSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
farmerSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
farmerSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('Farmer', farmerSchema);