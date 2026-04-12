const mongoose = require('mongoose');

const vendorRequestSchema = new mongoose.Schema(
  {
    vendorName: {
      type: String,
      required: [true, 'Vendor name is required'],
      trim: true,
      maxlength: [100, 'Vendor name cannot exceed 100 characters']
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
      maxlength: [50, 'Crop name cannot exceed 50 characters']
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1']
    },
    unit: {
      type: String,
      default: 'qtl',
      enum: ['qtl', 'kg', 'ton', 'bags']
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^\d{10}$/, 'Phone number must be 10 digits'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: ''
    },
    priceRange: {
      type: {
        min: Number,
        max: Number
      },
      default: null
    },
    isActive: {
      type: Boolean,
      default: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    }
  },
  { timestamps: true }
);

// TTL index for automatic expiration after 30 days
vendorRequestSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index for querying by crop and location
vendorRequestSchema.index({ cropName: 1, location: 1 });

// Index for sorting by creation date
vendorRequestSchema.index({ createdAt: -1 });

// Index for active requests
vendorRequestSchema.index({ isActive: 1, createdAt: -1 });

module.exports = mongoose.model('VendorRequest', vendorRequestSchema);
