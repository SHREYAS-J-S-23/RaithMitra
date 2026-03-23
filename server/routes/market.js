const express = require("express")
const router  = express.Router()
const axios   = require("axios")
const authMiddleware = require("../middleware/auth")

router.get("/prices", authMiddleware, async (req, res) => {
  try {
    if (!process.env.AGMARKNET_API_KEY) {
      return res.json({ success: true, data: [], message: "Market API key not configured" })
    }

    const response = await axios.get(
      "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070",
      {
        params: {
          "api-key": process.env.AGMARKNET_API_KEY,
          format:    "json",
          limit:     20
        },
        timeout: 8000
      }
    )

    return res.json({ success: true, data: response.data.records || [] })

  } catch (err) {
    console.error("Market API error:", err.message)
    // Never crash — return empty array with message
    return res.json({
      success: true,
      data:    [],
      message: "Live prices temporarily unavailable. Please try again later."
    })
  }
})

module.exports = router