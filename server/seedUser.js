const mongoose = require('mongoose');
const Farmer = require('./models/Farmer');
const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '.env'),
  override: true,
});

const seedUser = async () => {
  try {
    const mongoUri = (process.env.MONGODB_URI || 'mongodb://localhost:27017/raytamitra')
      .trim()
      .replace(/^['\"]|['\"]$/g, '');

    if (!process.env.MONGODB_URI || !process.env.MONGODB_URI.trim()) {
      console.warn('MONGODB_URI is empty. Falling back to mongodb://localhost:27017/raytamitra');
    }

    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');

    const dummyUser = {
      name: 'Ramu Farmer',
      phone: '9876543210',
      password: 'password123', // Will be hashed by pre-save hook
      village: 'Demo Village',
      district: 'Mysore',
      state: 'Karnataka',
      landArea: 5.5,
      soilType: 'red',
      lat: 12.9716,
      lon: 77.5946,
      preferredLanguage: 'kannada'
    };

    // Check if user exists
    const existing = await Farmer.findOne({ phone: dummyUser.phone });
    if (existing) {
      console.log('Dummy user already exists.');
      console.log(`Phone: ${dummyUser.phone}`);
      console.log(`Password: ${dummyUser.password}`);
    } else {
      await Farmer.create(dummyUser);
      console.log('Dummy user created successfully!');
      console.log(`Name: ${dummyUser.name}`);
      console.log(`Phone: ${dummyUser.phone}`);
      console.log(`Password: ${dummyUser.password}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error seeding user:', error);
    process.exit(1);
  }
};

seedUser();