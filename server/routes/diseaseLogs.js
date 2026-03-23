const express  = require("express")
const router   = express.Router()
const DiseaseLog = require("../models/DiseaseLog")
const authMiddleware = require("../middleware/auth")

router.get("/", authMiddleware, async (req, res) => {
  try {
    const logs = await DiseaseLog.find({ farmerId: req.farmer.id })
      .sort({ date: -1 })
      .limit(50)
    return res.json({ success: true, data: logs })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

module.exports = router
