const express = require('express');
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const Farmer = require('../models/Farmer');
const auth = require('../middleware/auth');

const router = express.Router();

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d'
  });
};

// @route   POST /api/auth/register
// @desc    Register a new farmer
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, phone, password, village, district, state, landArea, soilType, lat, lon, preferredLanguage } = req.body;

    // Check if basic required fields are provided
    if (!name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, phone, and password'
      });
    }

    // Check if farmer already exists
    const existingFarmer = await Farmer.findOne({ phone });
    if (existingFarmer) {
      return res.status(400).json({
        success: false,
        message: 'Farmer with this phone number already exists'
      });
    }

    // Create new farmer with defaults for optional fields
    const farmer = await Farmer.create({
      name,
      phone,
      password,
      village: village || 'Demo Village',
      district: district || 'Demo District',
      state: state || 'Karnataka',
      landArea: landArea || 1.0,
      soilType: soilType || 'red',
      lat: lat || 12.9716,
      lon: lon || 77.5946,
      preferredLanguage: preferredLanguage || 'kannada'
    });

    // Generate JWT token
    const token = generateToken(farmer._id);

    res.status(201).json({
      success: true,
      data: {
        token,
        farmer: farmer.toJSON()
      },
      message: 'Farmer registered successfully'
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login farmer
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    // Check if phone and password are provided
    if (!phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide phone and password'
      });
    }

    // Find farmer by phone
    const farmer = await Farmer.findOne({ phone });
    if (!farmer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await farmer.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate JWT token
    const token = generateToken(farmer._id);

    res.json({
      success: true,
      data: {
        token,
        farmer: farmer.toJSON()
      },
      message: 'Login successful'
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during login'
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get logged in farmer
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const farmer = await Farmer.findById(req.farmerId).select('-password');

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
      });
    }

    res.json({
      success: true,
      data: farmer,
      message: 'Farmer profile retrieved successfully'
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

module.exports = router;