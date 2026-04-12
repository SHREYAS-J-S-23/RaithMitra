const express = require('express');
const router = express.Router();
const VendorRequest = require('../models/VendorRequest');

// POST - Create new vendor request
router.post('/', async (req, res) => {
  try {
    const { vendorName, cropName, quantity, location, phone, unit, description, priceRange } = req.body;

    // Validation
    if (!vendorName || !cropName || !quantity || !location || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: vendorName, cropName, quantity, location, phone'
      });
    }

    // Phone validation
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone.replace(/\s+/g, ''))) {
      return res.status(400).json({
        success: false,
        message: 'Phone number must be 10 digits'
      });
    }

    // Quantity validation
    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    const vendorRequest = new VendorRequest({
      vendorName: vendorName.trim(),
      cropName: cropName.trim(),
      quantity: parseFloat(quantity),
      location: location.trim(),
      phone: phone.replace(/\s+/g, ''),
      unit: unit || 'qtl',
      description: description?.trim() || '',
      priceRange: priceRange || null,
      isActive: true
    });

    await vendorRequest.save();

    res.status(201).json({
      success: true,
      message: 'Vendor request posted successfully',
      data: vendorRequest
    });
  } catch (error) {
    console.error('Error creating vendor request:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating vendor request',
      error: error.message
    });
  }
});

// GET - Fetch all active vendor requests
router.get('/', async (req, res) => {
  try {
    const { cropName, location, sortBy = 'newest' } = req.query;

    // Build filter object
    let filter = { isActive: true };

    if (cropName && cropName !== 'All Crops') {
      filter.cropName = { $regex: cropName, $options: 'i' }; // Case-insensitive search
    }

    if (location && location !== 'All Locations') {
      filter.location = { $regex: location, $options: 'i' };
    }

    // Determine sort order
    let sortObj = {};
    if (sortBy === 'oldest') {
      sortObj = { createdAt: 1 };
    } else {
      sortObj = { createdAt: -1 }; // Default: newest first
    }

    const vendorRequests = await VendorRequest.find(filter)
      .sort(sortObj)
      .lean();

    // Add time ago calculation
    const requestsWithTimeAgo = vendorRequests.map((req) => {
      const createdTime = new Date(req.createdAt);
      const nowTime = new Date();
      const diffMs = nowTime - createdTime;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      let timeAgo = '';
      if (diffMins < 1) {
        timeAgo = 'Just now';
      } else if (diffMins < 60) {
        timeAgo = `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
      } else if (diffHours < 24) {
        timeAgo = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      } else if (diffDays < 7) {
        timeAgo = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
      } else {
        timeAgo = createdTime.toLocaleDateString('en-IN');
      }

      return {
        ...req,
        timeAgo
      };
    });

    res.json({
      success: true,
      data: requestsWithTimeAgo,
      count: requestsWithTimeAgo.length
    });
  } catch (error) {
    console.error('Error fetching vendor requests:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching vendor requests',
      error: error.message
    });
  }
});

// GET - Get unique crop names for filter dropdown
router.get('/crops/list', async (req, res) => {
  try {
    const crops = await VendorRequest.find({ isActive: true })
      .distinct('cropName')
      .lean();

    const sortedCrops = crops.sort();

    res.json({
      success: true,
      data: sortedCrops
    });
  } catch (error) {
    console.error('Error fetching crops:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crop list',
      error: error.message
    });
  }
});

// GET - Get unique locations for filter dropdown
router.get('/locations/list', async (req, res) => {
  try {
    const locations = await VendorRequest.find({ isActive: true })
      .distinct('location')
      .lean();

    const sortedLocations = locations.sort();

    res.json({
      success: true,
      data: sortedLocations
    });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching location list',
      error: error.message
    });
  }
});

// PUT - Update vendor request (mark as inactive/delete)
router.put('/:id/deactivate', async (req, res) => {
  try {
    const vendorRequest = await VendorRequest.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!vendorRequest) {
      return res.status(404).json({
        success: false,
        message: 'Vendor request not found'
      });
    }

    res.json({
      success: true,
      message: 'Vendor request deactivated',
      data: vendorRequest
    });
  } catch (error) {
    console.error('Error updating vendor request:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating vendor request',
      error: error.message
    });
  }
});

// DELETE - Delete vendor request
router.delete('/:id', async (req, res) => {
  try {
    const vendorRequest = await VendorRequest.findByIdAndDelete(req.params.id);

    if (!vendorRequest) {
      return res.status(404).json({
        success: false,
        message: 'Vendor request not found'
      });
    }

    res.json({
      success: true,
      message: 'Vendor request deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting vendor request:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting vendor request',
      error: error.message
    });
  }
});

module.exports = router;
