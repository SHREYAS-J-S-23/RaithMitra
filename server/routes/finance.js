const express = require('express');
const Finance = require('../models/Finance');
const Crop = require('../models/Crop');
const auth = require('../middleware/auth');

const router = express.Router();

const normalizeType = (value) => {
  const v = String(value || '').toLowerCase().trim();
  return v === 'income' ? 'income' : 'expense';
};

const normalizeCategory = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return 'Other';

  const map = {
    seeds: 'Seeds',
    seed: 'Seeds',
    fertilizer: 'Fertilizer',
    fertiliser: 'Fertilizer',
    pesticide: 'Pesticide',
    labour: 'Labour',
    labor: 'Labour',
    equipment: 'Equipment',
    irrigation: 'Irrigation',
    transport: 'Transport',
    'land rent': 'Land Rent',
    emi: 'EMI',
    other: 'Other',
    'crop sale': 'Crop Sale',
    'government subsidy': 'Government Subsidy',
    'other income': 'Other Income',
    'insurance claim': 'Insurance Claim',
  };

  return map[raw.toLowerCase()] || raw;
};

const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
};

const toDateOrNull = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

// @route   GET /api/finance
// @desc    Get all transactions with optional date filter
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const farmerId = req.farmerId;
    const { startDate, endDate, type } = req.query;

    let filter = { farmerId };

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        filter.date.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.date.$lte = new Date(endDate);
      }
    }

    if (type) {
      filter.type = type;
    }

    const transactions = await Finance.find(filter)
      .populate('cropId', 'cropName variety')
      .sort({ date: -1 });

    res.json({
      success: true,
      data: transactions,
      message: 'Transactions retrieved successfully'
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   POST /api/finance
// @desc    Add new transaction
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { type, category, amount, date, cropId, note } = req.body;

    if (!type || !category || amount === undefined || amount === null || date === undefined || date === null) {
      return res.status(400).json({
        success: false,
        message: 'Please provide type, category, amount, and date'
      });
    }

    const normalizedType = normalizeType(type);
    const normalizedCategory = normalizeCategory(category);
    const numericAmount = toNumber(amount);
    const dateValue = toDateOrNull(date);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be a valid number greater than 0'
      });
    }

    if (!dateValue) {
      return res.status(400).json({
        success: false,
        message: 'Date format is invalid'
      });
    }

    let valid = true;
    if (cropId) {
      const crop = await Crop.findOne({ _id: cropId, farmerId: req.farmerId });
      if (!crop) {
        valid = false;
      }
    }

    if (!valid && cropId) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found or does not belong to this farmer'
      });
    }

    const transaction = await Finance.create({
      farmerId: req.farmerId,
      type: normalizedType,
      category: normalizedCategory,
      amount: numericAmount,
      date: dateValue,
      cropId: cropId || null,
      note: note || ''
    });

    // Populate crop details
    if (cropId) {
      await transaction.populate('cropId', 'cropName variety');
    }

    res.status(201).json({
      success: true,
      data: transaction,
      message: 'Transaction added successfully'
    });
  } catch (error) {
    console.error('Add transaction error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   DELETE /api/finance/:id
// @desc    Delete transaction
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Finance.findOneAndDelete({ _id: id, farmerId: req.farmerId });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      data: {},
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   GET /api/finance/summary
// @desc    Get monthly breakdown
// @access  Private
router.get('/summary', auth, async (req, res) => {
  try {
    const farmerId = req.farmerId;

    // Get monthly income
    const monthlyIncome = await Finance.aggregate([
      {
        $match: {
          farmerId: farmerId,
          type: 'income'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } }
    ]);

    // Get monthly expenses
    const monthlyExpenses = await Finance.aggregate([
      {
        $match: {
          farmerId: farmerId,
          type: 'expense'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } }
    ]);

    // Get category breakdown
    const categoryBreakdown = await Finance.aggregate([
      {
        $match: {
          farmerId: farmerId
        }
      },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        monthlyIncome,
        monthlyExpenses,
        categoryBreakdown
      },
      message: 'Finance summary retrieved successfully'
    });
  } catch (error) {
    console.error('Get finance summary error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   GET /api/finance/charts
// @desc    Get Recharts-ready monthly data
// @access  Private
router.get('/charts', auth, async (req, res) => {
  try {
    const farmerId = req.farmerId;

    // Get last 12 months data
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 11);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    const monthlyData = await Finance.aggregate([
      {
        $match: {
          farmerId: farmerId,
          date: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          income: {
            $sum: {
              $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
            }
          },
          expenses: {
            $sum: {
              $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
            }
          }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format data for Recharts
    const chartData = monthlyData.map(item => {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return {
        month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
        income: item.income,
        expenses: item.expenses,
        profit: item.income - item.expenses
      };
    });

    // Fill missing months with zero values
    const completeChartData = [];
    const currentDate = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() - i);
      date.setDate(1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

      const existingData = chartData.find(d => d.month === `${monthName}`);
      completeChartData.push({
        month: monthName,
        income: existingData ? existingData.income : 0,
        expenses: existingData ? existingData.expenses : 0,
        profit: existingData ? existingData.profit : 0
      });
    }

    res.json({
      success: true,
      data: completeChartData,
      message: 'Chart data retrieved successfully'
    });
  } catch (error) {
    console.error('Get chart data error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

module.exports = router;