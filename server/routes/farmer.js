const express = require('express');
const Farmer = require('../models/Farmer');
const Crop = require('../models/Crop');
const Finance = require('../models/Finance');
const Loan = require('../models/Loan');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/farmer/profile
// @desc    Get farmer profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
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
      message: 'Profile retrieved successfully'
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   PUT /api/farmer/profile
// @desc    Update farmer profile
// @access  Private
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, village, district, state, landArea, soilType, lat, lon, preferredLanguage } = req.body;

    const farmer = await Farmer.findByIdAndUpdate(
      req.farmerId,
      {
        name,
        village,
        district,
        state,
        landArea,
        soilType,
        lat,
        lon,
        preferredLanguage
      },
      { new: true, runValidators: true }
    ).select('-password');

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
      });
    }

    res.json({
      success: true,
      data: farmer,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   GET /api/farmer/dashboard
// @desc    Get dashboard statistics
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const farmerId = req.farmerId;

    // Get total crops count
    const totalCrops = await Crop.countDocuments({ farmerId });

    // Get crops by status
    const growingCrops = await Crop.countDocuments({ farmerId, status: 'growing' });
    const harvestedCrops = await Crop.countDocuments({ farmerId, status: 'harvested' });
    const soldCrops = await Crop.countDocuments({ farmerId, status: 'sold' });

    // Get total income and expenses
    const incomeResult = await Finance.aggregate([
      { $match: { farmerId: farmerId, type: 'income' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalIncome = incomeResult[0]?.total || 0;

    const expenseResult = await Finance.aggregate([
      { $match: { farmerId: farmerId, type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalExpenses = expenseResult[0]?.total || 0;

    const netProfitLoss = totalIncome - totalExpenses;

    // Get active loans
    const activeLoans = await Loan.countDocuments({ farmerId, status: 'active' });

    // Get next EMI details
    const activeLoansList = await Loan.find({ farmerId, status: 'active' });
    let nextEmi = null;
    if (activeLoansList.length > 0) {
      const loanWithNextEmi = activeLoansList.find(loan => {
        const today = new Date();
        const nextDate = new Date(today);
        nextDate.setDate(loan.emiDay);
        if (today.getDate() > loan.emiDay) {
          nextDate.setMonth(nextDate.getMonth() + 1);
        }
        return true;
      });

      if (loanWithNextEmi) {
        const today = new Date();
        const nextDate = new Date(today);
        nextDate.setDate(loanWithNextEmi.emiDay);
        if (today.getDate() > loanWithNextEmi.emiDay) {
          nextDate.setMonth(nextDate.getMonth() + 1);
        }

        nextEmi = {
          date: nextDate,
          amount: loanWithNextEmi.emiAmount,
          bankName: loanWithNextEmi.bankName
        };
      }
    }

    res.json({
      success: true,
      data: {
        totalCrops,
        growingCrops,
        harvestedCrops,
        soldCrops,
        totalIncome,
        totalExpenses,
        netProfitLoss,
        activeLoans,
        nextEmi
      },
      message: 'Dashboard data retrieved successfully'
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

module.exports = router;