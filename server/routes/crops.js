const express = require('express');
const Crop = require('../models/Crop');
const auth = require('../middleware/auth');

const router = express.Router();

const normalizeSeason = (season) => {
  if (!season) return 'kharif';
  const s = String(season).toLowerCase().trim();
  if (s === 'zaid') return 'summer';
  if (['kharif', 'rabi', 'summer'].includes(s)) return s;
  return 'kharif';
};

const normalizeStatus = (status) => {
  if (!status) return 'growing';
  const s = String(status).toLowerCase().trim();
  if (s === 'active' || s === 'growing') return 'growing';
  if (s === 'planning') return 'growing';
  if (s === 'harvested') return 'harvested';
  if (s === 'sold') return 'sold';
  return 'growing';
};

const toNumber = (v, fallback = 0) => {
  if (v === null || v === undefined || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const toDateOrNull = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

const serializeCropForClient = (doc) => {
  const crop = doc.toObject ? doc.toObject() : doc;
  return {
    ...crop,
    expectedHarvestDate: crop.expectedHarvest,
    actualHarvestDate: crop.actualHarvest,
    status: crop.status === 'growing' ? 'active' : crop.status,
    season: crop.season === 'summer' ? 'zaid' : crop.season,
  };
};

// @route   GET /api/crops
// @desc    Get all crops for farmer
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const crops = await Crop.find({ farmerId: req.farmerId })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: crops.map(serializeCropForClient),
      message: 'Crops retrieved successfully'
    });
  } catch (error) {
    console.error('Get crops error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   POST /api/crops
// @desc    Add new crop
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    console.log("Crop POST body:", req.body)
    console.log("Farmer ID:", req.farmerId)

    const { cropName, variety, sowDate, expectedHarvestDate, area, season, seedCost, fertilizerCost, laborCost } = req.body

    if (!cropName || !sowDate || !area || !season) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${!cropName ? "cropName " : ""}${!sowDate ? "sowDate " : ""}${!area ? "area " : ""}${!season ? "season" : ""}`
      })
    }

    const crop = new Crop({
      farmerId:            req.farmerId,
      cropName,
      variety:             variety || "",
      sowDate:             new Date(sowDate),
      expectedHarvestDate: expectedHarvestDate ? new Date(expectedHarvestDate) : null,
      area:                Number(area),
      season,
      seedCost:            Number(seedCost) || 0,
      fertilizerCost:      Number(fertilizerCost) || 0,
      laborCost:           Number(laborCost) || 0,
      status:              "growing"
    })

    await crop.save()
    return res.status(201).json({ success: true, data: crop, message: "Crop added successfully" })

  } catch (err) {
    console.error("Crop save error:", err.message)
    return res.status(500).json({ success: false, message: err.message })
  }
})

// @route   PUT /api/crops/:id
// @desc    Update crop
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (updateData.expectedHarvestDate || updateData.expectedHarvest) {
      updateData.expectedHarvest = toDateOrNull(updateData.expectedHarvestDate || updateData.expectedHarvest);
      delete updateData.expectedHarvestDate;
    }

    if (updateData.actualHarvestDate || updateData.actualHarvest) {
      updateData.actualHarvest = toDateOrNull(updateData.actualHarvestDate || updateData.actualHarvest);
      delete updateData.actualHarvestDate;
    }

    if (updateData.season) updateData.season = normalizeSeason(updateData.season);
    if (updateData.status) updateData.status = normalizeStatus(updateData.status);

    ['area', 'seedCost', 'fertilizerCost', 'laborCost', 'yieldKg', 'soldPricePerKg', 'totalIncome'].forEach((key) => {
      if (key in updateData && updateData[key] !== '' && updateData[key] !== null && updateData[key] !== undefined) {
        updateData[key] = toNumber(updateData[key], 0);
      }
      if (updateData[key] === '') {
        delete updateData[key];
      }
    });

    if (updateData.variety !== undefined) {
      updateData.variety = String(updateData.variety || 'General').trim();
    }

    const crop = await Crop.findOneAndUpdate(
      { _id: id, farmerId: req.farmerId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found'
      });
    }

    res.json({
      success: true,
      data: serializeCropForClient(crop),
      message: 'Crop updated successfully'
    });
  } catch (error) {
    console.error('Update crop error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   DELETE /api/crops/:id
// @desc    Delete crop
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    const crop = await Crop.findOneAndDelete({ _id: id, farmerId: req.farmerId });

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found'
      });
    }

    res.json({
      success: true,
      data: {},
      message: 'Crop deleted successfully'
    });
  } catch (error) {
    console.error('Delete crop error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   GET /api/crops/summary
// @desc    Get crop summary
// @access  Private
router.get('/summary', auth, async (req, res) => {
  try {
    const farmerId = req.farmerId;

    // Get crops by season
    const seasonStats = await Crop.aggregate([
      { $match: { farmerId: farmerId } },
      { $group: { _id: '$season', count: { $sum: 1 }, totalArea: { $sum: '$area' } } }
    ]);

    // Get crops by status
    const statusStats = await Crop.aggregate([
      { $match: { farmerId: farmerId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Get top crops by area
    const topCrops = await Crop.aggregate([
      { $match: { farmerId: farmerId } },
      { $group: { _id: '$cropName', totalArea: { $sum: '$area' }, count: { $sum: 1 } } },
      { $sort: { totalArea: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        seasonStats,
        statusStats,
        topCrops,
        totalCrops: await Crop.countDocuments({ farmerId })
      },
      message: 'Crop summary retrieved successfully'
    });
  } catch (error) {
    console.error('Get crop summary error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

module.exports = router;