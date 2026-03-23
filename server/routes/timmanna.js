require("dotenv").config()
const express  = require("express")
const router   = express.Router()
const multer   = require("multer")
const upload   = multer({ storage: multer.memoryStorage() })
const authMiddleware = require("../middleware/auth")
const Farmer   = require("../models/Farmer")
const Crop     = require("../models/Crop")
const DiseaseLog = require("../models/DiseaseLog")
const Finance  = require("../models/Finance")
const Loan     = require("../models/Loan")
const { ElevenLabsClient } = require("elevenlabs")
const { GoogleGenerativeAI } = require("@google/generative-ai")
const Groq = require("groq-sdk")
const { File } = require("node:buffer")
const axios = require('axios')

const ML_URL = () => process.env.ML_SERVICE_URL || 'http://localhost:8000'

// Initialize AI clients
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null
const elevenLabs = new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY })

// --- Helper Functions ---

const generateAudio = async (text) => {
  const cleanText = String(text || "").replace(/\s+/g, " ").trim()
  if (!cleanText) return null

  try {
    const audioStream = await elevenLabs.textToSpeech.convert("JBFqnCBsd6RMkjVDRZzb", {
      text: cleanText,
      model_id: "eleven_multilingual_v2",
      output_format: "mp3_44100_128",
    })
    const chunks = []
    for await (const chunk of audioStream) {
      chunks.push(chunk)
    }
    const buffer = Buffer.concat(chunks)
    return buffer.toString("base64")
  } catch (err) {
    console.error("ElevenLabs error:", err.message)
  }

  // Fallback TTS (no API key): Google Translate TTS endpoint
  try {
    const limited = encodeURIComponent(cleanText.slice(0, 180))
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=kn&client=tw-ob&q=${limited}`
    const response = await axios.get(ttsUrl, {
      responseType: "arraybuffer",
      headers: {
        "User-Agent": "Mozilla/5.0"
      },
      timeout: 10000
    })

    return Buffer.from(response.data).toString("base64")
  } catch (fallbackErr) {
    console.error("Fallback TTS error:", fallbackErr.message)
    return null
  }
}

const buildSystemPrompt = (farmer, context, searchContext) => `
You are Timmanna (ತಿಮ್ಮಣ್ಣ), a warm and friendly agricultural AI assistant for farmers in Karnataka.

CRITICAL RULES:
1. Speak ONLY in Kannada language. Never use English.
2. Use the provided "Farm Context" and "Search Data" to answer.
3. Give complete and practical answers. Default to 4-6 Kannada sentences.
  If user asks for detail (e.g., "complete", "detail", "ವಿವರವಾಗಿ", "ಪೂರ್ಣ"), give 8-12 concise Kannada points.
4. Address farmer as "ರೈತರೇ".
5. Speak natural numbers ("ಒಂದು ಲಕ್ಷ" not "100000").
6. If the user asks for realtime info like weather/prices, use the SEARCH DATA section.

FARMER: ${farmer.name}, ${farmer.district}
LAND: ${farmer.landArea} ha, ${farmer.soilType} Soil

FARM CONTEXT:
${context}

SEARCH DATA (Real-time info):
${searchContext || "No search data needed."}

COMMANDS (Append to end if needed):
NAVIGATE:dashboard | NAVIGATE:crops | NAVIGATE:disease | NAVIGATE:finance
ACTION:add_loan:[amount]:[bank] | ACTION:add_expense:[amount]:[category]
`

const getFarmerContext = async (farmerId) => {
  try {
    const now      = new Date()
    const start    = new Date(now.getFullYear(), now.getMonth(), 1)
    const crops    = await Crop.find({ farmerId }).sort({ createdAt: -1 }).limit(5)
    const diseases = await DiseaseLog.find({ farmerId }).sort({ createdAt: -1 }).limit(3)
    const finances = await Finance.find({ farmerId, date: { $gte: start } })
    const loans    = await Loan.find({ farmerId, status: "active" })

    const income    = finances.filter(f => f.type === "income").reduce((s, f) => s + f.amount, 0)
    const expense   = finances.filter(f => f.type === "expense").reduce((s, f) => s + f.amount, 0)
    const totalLoan = loans.reduce((s, l) => s + (l.remainingAmount || 0), 0)

    const diseaseSummary = diseases.length
      ? diseases.map(d => `${d.cropName}: ${d.predictedDisease} (${Math.round(d.confidence || 0)}%)`).join(" | ")
      : "None"

    return `Crops: ${crops.map(c => c.cropName).join(", ") || "None"}
Month Income: ₹${income}, Expense: ₹${expense}
Disease History: ${diseaseSummary}
Loans: ${loans.length}, Outstanding: ₹${totalLoan}`
  } catch {
    return "Data unavailable."
  }
}

const getPlatformInsights = async (query, farmer) => {
  const q = String(query || "").toLowerCase()
  let insights = ""

  // Disease model integration via historical predictions
  if (q.includes("disease") || q.includes("ರೋಗ") || q.includes("history") || q.includes("ಇತಿಹಾಸ")) {
    try {
      const recent = await DiseaseLog.find({ farmerId: farmer._id }).sort({ createdAt: -1 }).limit(5)
      if (recent.length) {
        insights += "\nRecent Disease Predictions from your model logs:"
        recent.forEach((d, i) => {
          insights += `\n${i + 1}. ${d.cropName} - ${d.predictedDisease}, confidence ${Math.round(d.confidence || 0)}%, severity ${d.severity}`
        })
      }
    } catch (err) {
      console.error("Disease insight error:", err.message)
    }
  }

  // AI Tips / Crop recommendation model integration
  if (q.includes("tip") || q.includes("ಸಲಹೆ") || q.includes("recommend") || q.includes("ಬೆಳೆ ಸಲಹೆ")) {
    try {
      const payload = {
        N: 60,
        P: 35,
        K: 30,
        temperature: 26,
        humidity: 70,
        ph: farmer.soilType?.toLowerCase() === "black" ? 7.2 : 6.5,
        rainfall: 120
      }
      const recRes = await axios.post(`${ML_URL()}/predict/crop-recommend`, payload, { timeout: 20000 })
      const recData = recRes.data?.data || recRes.data
      const top = (recData?.top_recommendations || []).slice(0, 3)
      if (top.length) {
        insights += "\nModel Crop Recommendations (from ML service):"
        top.forEach((r, i) => {
          insights += `\n${i + 1}. ${r.crop} (${Math.round((r.probability || 0) * 100)}%)`
        })
      }
    } catch (err) {
      console.error("ML recommendation insight error:", err.message)
    }
  }

  // Yield prediction model integration
  if (q.includes("yield") || q.includes("ಉತ್ಪಾದನೆ") || q.includes("ಮುನ್ಸೂಚನೆ") || q.includes("ಇಳುವರಿ")) {
    try {
      const activeCrop = await Crop.findOne({ farmerId: farmer._id }).sort({ createdAt: -1 })
      const yPayload = {
        crop: activeCrop?.cropName || "Rice",
        state: farmer.state || "Karnataka",
        district: farmer.district || "Mysore",
        season: activeCrop?.season || "kharif",
        area: Number(activeCrop?.area || farmer.landArea || 1)
      }
      const yRes = await axios.post(`${ML_URL()}/predict/yield`, yPayload, { timeout: 20000 })
      const yData = yRes.data?.data || yRes.data
      if (yData) {
        insights += `\nYield Model Estimate: ${Math.round(yData.total_kg || 0)} kg total, approx income ₹${Math.round(yData.estimated_income || 0)}.`
      }
    } catch (err) {
      console.error("ML yield insight error:", err.message)
    }
  }

  return insights
}

// Simple Web Search Simulation (Using public APIs or mock for reliability without keys)
const performWebSearch = async (query, farmer) => {
  const q = query.toLowerCase()
  let data = ""
  
  // 1. Weather (Open-Meteo)
  if (q.includes("weather") || q.includes("ಹವಾಮಾನ") || q.includes("ಮಳೆ")) {
    try {
        const lat = farmer.lat || 12.9716
        const lon = farmer.lon || 77.5946
        const wRes = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,precipitation_sum&timezone=auto`)
        const w = wRes.data
        data += `\nWeather in ${farmer.district}: Temp ${w.current_weather.temperature}°C. Max: ${w.daily.temperature_2m_max[0]}°C.`
    } catch (e) {
        data += "\nWeather service typically reports clear skies this season."
    }
  }

  // 2. Prices (Mock for demonstration, ideally use govt API)
  if (q.includes("price") || q.includes("ಬೆಲೆ") || q.includes("market") || q.includes("ಬೆಳೆ")) {
    data += `\nMarket Prices (Latest Today): 
    - Rice (Sona Masoori): ₹4200/quintal
    - Ragi: ₹3500/quintal
    - Tomato: ₹12/kg
    - Onion: ₹24/kg` 
  }

  // 3. News / General
  if (q.includes("news") || q.includes("ಸುದ್ದಿ") || q.includes("scheme")) {
     data += `\nLatest News: PM Kisan installment released. New subsidy of 50% on drip irrigation announced by Karnataka Govt.`
  }

  return data
}

const executeAction = async (actionString, farmerId) => {
  try {
    const parts = actionString.split(":")
    const type  = parts[1]

    if (type === "add_loan") {
      await new Loan({
        farmerId,
        bankName:        parts[3] || "Bank",
        principalAmount: Number(parts[2]) || 0,
        remainingAmount: Number(parts[2]) || 0,
        status:          "active",
        takenDate:       new Date(),
        dueDate:         new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        emiDay:          5,
        totalMonths:     12,
        emiAmount:       Math.round(Number(parts[2]) / 12)
      }).save()
    }

    if (type === "add_expense") {
      await Finance.create({
        farmerId,
        type:     "expense",
        category: parts[3] || "Farm Input",
        amount:   Number(parts[2]) || 0,
        date:     new Date()
      })
    }
  } catch (err) {
    console.error("Action error:", err.message)
  }
}

const cleanModelReply = (text = "") => {
  let replyText = String(text || "").trim()
  let navigateTo = null

  const actionMatch = replyText.match(/ACTION:([^\s]+)/)
  if (actionMatch) {
    replyText = replyText.replace(/ACTION:[^\s]+/, "").trim()
  }

  const navMatch = replyText.match(/NAVIGATE:([\w-]+)/)
  if (navMatch) {
    navigateTo = navMatch[1]
    replyText = replyText.replace(/NAVIGATE:[\w-]+/, "").trim()
  }

  return {
    replyText: replyText || "ರೈತರೇ, ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಮತ್ತೆ ಹೇಳಿ.",
    navigateTo,
    actionMatch: actionMatch ? actionMatch[0] : null
  }
}

const localKannadaFallback = (farmer, userText = "") => {
  const q = String(userText || "").toLowerCase()

  if (q.includes("ಹವಾಮಾನ") || q.includes("weather") || q.includes("ಮಳೆ")) {
    return "ರೈತರೇ, ಇಂದು ನಿಮ್ಮ ಪ್ರದೇಶದಲ್ಲಿ ಮಧ್ಯಮ ಉಷ್ಣಾಂಶ ಇರಬಹುದು ಮತ್ತು ಮಧ್ಯಾಹ್ನ ಸ್ವಲ್ಪ ಬಿಸಿಯಾಗುವ ಸಾಧ್ಯತೆ ಇದೆ. ಬೆಳಿಗ್ಗೆ ಮಣ್ಣಿನ ತೇವಾಂಶ ನೋಡಿಕೊಂಡು ಮಾತ್ರ ನೀರು ಹಾಕಿ, ಹೆಚ್ಚುವರಿ ನೀರಾವರಿ ತಪ್ಪಿಸಿ. ಎಲೆಗಳ ಮೇಲೆ ಕಲೆ ಅಥವಾ ಕುಗ್ಗುವಿಕೆ ಕಂಡರೆ ಸಂಜೆ ವೇಳೆಗೆ ಪರಿಶೀಲನೆ ಮಾಡಿ. ನಾಳೆ ಮಳೆ ಸಾಧ್ಯತೆ ಇದ್ದರೆ ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ ಮುಂದೂಡಿ. ಬೆಳೆ ಹಂತಕ್ಕೆ ತಕ್ಕಂತೆ ನೀರು, ಪೋಷಕಾಂಶ ಮತ್ತು ಕೀಟ ನಿಯಂತ್ರಣವನ್ನು ದಿನವಾರು ಯೋಜಿಸಿ."
  }

  if (q.includes("ಬೆಲೆ") || q.includes("price") || q.includes("market")) {
    return "ರೈತರೇ, ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ದಿನದಿಂದ ದಿನಕ್ಕೆ ಬದಲಾಗುತ್ತವೆ, ಆದ್ದರಿಂದ ಒಂದು ಮಾರುಕಟ್ಟೆ ಮಾತ್ರವಲ್ಲ ಎರಡು-ಮೂರು ಮಾರುಕಟ್ಟೆಗಳ ದರ ಹೋಲಿಕೆ ಮಾಡಿ. ಬೆಳಗಿನ ಹರಾಜು ಮತ್ತು ಮಧ್ಯಾಹ್ನದ ದರದಲ್ಲಿ ವ್ಯತ್ಯಾಸ ಇರುವುದರಿಂದ ಸಮಯ ಆಯ್ಕೆ ಬಹಳ ಮುಖ್ಯ. ಸಾಗಾಟ ವೆಚ್ಚ, ಕಮಿಷನ್ ಮತ್ತು ತೂಕ ನಷ್ಟವನ್ನು ಸೇರಿಸಿ ನಿಕರಿ ಆದಾಯ ಲೆಕ್ಕ ಹಾಕಿ ಮಾರಾಟ ನಿರ್ಧರಿಸಿ. ಗುಣಮಟ್ಟವನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ ಮಾರಾಟ ಮಾಡಿದರೆ ಉತ್ತಮ ದರ ಸಿಗುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚು. ಸಾಧ್ಯವಿದ್ದರೆ ಸಂಗ್ರಹಣೆ ಮಾಡಿ ದರ ಏರಿಕೆಯ ದಿನದಲ್ಲಿ ಹಂತ ಹಂತವಾಗಿ ಮಾರಾಟ ಮಾಡಿ."
  }

  if (q.includes("ಸಾಲ") || q.includes("loan") || q.includes("ಖರ್ಚು") || q.includes("expense")) {
    return "ರೈತರೇ, ಸಾಲ ಮತ್ತು ಖರ್ಚುಗಳನ್ನು ವಾರವಾರು ಹಾಗೂ ತಿಂಗಳವಾರು ಪ್ರತ್ಯೇಕವಾಗಿ ದಾಖಲಿಸಿದರೆ ನಗದು ಹರಿವು ಸ್ಪಷ್ಟವಾಗುತ್ತದೆ. ಪ್ರತಿ ಸಾಲಕ್ಕೆ ಬಡ್ಡಿದರ, ಕಂತು ದಿನಾಂಕ ಮತ್ತು ಬಾಕಿ ಮೊತ್ತವನ್ನು ಮೊದಲು ಸರಿಹೊಂದಿಸಿ ಹೆಚ್ಚಿನ ಬಡ್ಡಿಯ ಸಾಲವನ್ನು ಆದ್ಯತೆಯಲ್ಲಿ ತೀರಿಸಿ. ಬೆಳೆ ಚಕ್ರಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಆದಾಯ ಬರುವ ತಿಂಗಳಲ್ಲೇ ಕಂತು ಯೋಜನೆ ಮಾಡಿದರೆ ದಂಡ ತಪ್ಪುತ್ತದೆ. ಖರ್ಚುಗಳನ್ನು ಬೀಜ, ರಸಗೊಬ್ಬರ, ಕಾರ್ಮಿಕ, ನೀರಾವರಿ ಎಂದು ವಿಭಾಗಿಸಿದರೆ ಅನಾವಶ್ಯಕ ವೆಚ್ಚ ಕಡಿಮೆ ಮಾಡಬಹುದು. ಬೇಕಿದ್ದರೆ ಈಗಲೇ ಹೊಸ ಖರ್ಚು ಅಥವಾ ಸಾಲ ದಾಖಲಿಸಲು ನಾನು ಹಂತ ಹಂತವಾಗಿ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ."
  }

  return `ನಮಸ್ಕಾರ ರೈತರೇ ${farmer?.name ? farmer.name : ""}! ನಾನು ತಿಮ್ಮಣ್ಣ. ನಿಮ್ಮ ಬೆಳೆ, ಹವಾಮಾನ, ಮಾರುಕಟ್ಟೆ ಬೆಲೆ, ಸಾಲ ಮತ್ತು ಹಣಕಾಸು ವಿಷಯದಲ್ಲಿ ಸಹಾಯಕ್ಕೆ ಸಿದ್ದನಿದ್ದೇನೆ.`.trim()
}

const generateWithGemini = async ({ farmer, context, searchContext, text, history = [] }) => {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

  if (!text) {
    const prompt = `
    You are Timmanna, a Kannada agricultural assistant.
    Farmer: ${farmer.name}.
    Context: ${context}.
    Task: Greet the farmer warmly in Kannada (2 sentences). Ask what help they need.
    Output ONLY the Kannada text.
    `

    const result = await model.generateContent(prompt)
    return result.response.text()
  }

  const chatHistory = history.slice(-6).map(h => ({
    role: h.role === "assistant" || h.role === "model" ? "model" : "user",
    parts: [{ text: h.content || h.text || "" }]
  }))

  const chat = model.startChat({
    history: [
      { role: "user", parts: [{ text: buildSystemPrompt(farmer, context, searchContext) }] },
      { role: "model", parts: [{ text: "ನಮಸ್ಕಾರ ರೈತರೇ! ನಾನು ಸಿದ್ಧವಾಗಿದ್ದೇನೆ." }] },
      ...chatHistory
    ]
  })

  const result = await chat.sendMessage(text)
  return result.response.text()
}

const generateWithGroq = async ({ farmer, context, searchContext, text, history = [] }) => {
  if (!groq) throw new Error("GROQ_NOT_CONFIGURED")

  if (!text) {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: buildSystemPrompt(farmer, context, searchContext) },
        { role: "user", content: `Farmer name: ${farmer.name}. Give a warm Kannada greeting in 2 short sentences and ask what help is needed.` }
      ],
      temperature: 0.7,
      max_tokens: 260
    })
    return completion.choices?.[0]?.message?.content || ""
  }

  const messages = [
    { role: "system", content: buildSystemPrompt(farmer, context, searchContext) },
    ...history.slice(-6).map(h => ({
      role: h.role === "assistant" || h.role === "model" ? "assistant" : "user",
      content: h.content || h.text || ""
    })),
    { role: "user", content: text }
  ]

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages,
    temperature: 0.7,
    max_tokens: 700
  })

  return completion.choices?.[0]?.message?.content || ""
}

const generateReplyWithFallback = async ({ farmer, context, searchContext, text, history = [] }) => {
  try {
    const geminiReply = await generateWithGemini({ farmer, context, searchContext, text, history })
    return { reply: geminiReply, provider: "gemini" }
  } catch (err) {
    console.error("Gemini failed, switching fallback:", err.message)
  }

  try {
    const groqReply = await generateWithGroq({ farmer, context, searchContext, text, history })
    return { reply: groqReply, provider: "groq" }
  } catch (err) {
    console.error("Groq fallback failed, switching local fallback:", err.message)
  }

  return { reply: localKannadaFallback(farmer, text), provider: "local" }
}

const transcribeWithGroqFallback = async (buffer, mimeType = "audio/webm") => {
  if (!groq) return { text: "", model: null, error: "GROQ_NOT_CONFIGURED" }

  const extFromMime = {
    "audio/webm": "webm",
    "audio/webm;codecs=opus": "webm",
    "audio/mp4": "mp4",
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
    "audio/x-m4a": "m4a",
    "audio/wav": "wav",
    "audio/aac": "aac"
  }

  const extension = extFromMime[mimeType] || "webm"
  const filename = `voice.${extension}`
  const audioFile = new File([buffer], filename, { type: mimeType || "audio/webm" })

  const attempts = [
    { model: "whisper-large-v3", language: "kn" },
    { model: "whisper-large-v3", language: undefined },
    { model: "whisper-large-v3-turbo", language: "kn" },
    { model: "whisper-large-v3-turbo", language: undefined }
  ]

  let lastError = null
  let blockedCount = 0

  for (const attempt of attempts) {
    try {
      const transcription = await groq.audio.transcriptions.create({
        file: audioFile,
        model: attempt.model,
        language: attempt.language,
        response_format: "verbose_json",
        temperature: 0
      })

      const text = (transcription?.text || "").trim()
      if (text) {
        return { text, model: attempt.model, error: null }
      }
    } catch (err) {
      lastError = err
      if (String(err?.message || "").includes("model_permission_blocked_org")) blockedCount += 1
      console.error(`Groq STT attempt failed (${attempt.model}${attempt.language ? `, ${attempt.language}` : ""}):`, err.message)
    }
  }

  if (blockedCount >= attempts.length) {
    return { text: "", model: null, error: "STT_MODEL_BLOCKED" }
  }

  return { text: "", model: null, error: lastError?.message || "STT_FAILED" }
}

// --- Routes ---

router.get("/greet", authMiddleware, async (req, res) => {
  try {
    const farmer = await Farmer.findById(req.farmer.id)
    if (!farmer) return res.status(404).json({ success: false })

    const context = await getFarmerContext(req.farmer.id)
    const { reply, provider } = await generateReplyWithFallback({ farmer, context, searchContext: "", text: "", history: [] })
    const greeting = reply || localKannadaFallback(farmer)
    const audio = await generateAudio(greeting)

    res.json({ success: true, data: { greeting, audio, provider } })
  } catch (err) {
    console.error("Greet error:", err.message)
    const fallback = "ನಮಸ್ಕಾರ ರೈತರೇ! ನಾನು ತಿಮ್ಮಣ್ಣ. ನಿಮಗೆ ಯಾವ ಸಹಾಯ ಬೇಕು ಹೇಳಿ."
    const audio = await generateAudio(fallback)
    res.json({ success: true, data: { greeting: fallback, audio, provider: "local" } })
  }
})

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { text, history = [] } = req.body
    const farmer = await Farmer.findById(req.farmer.id)
    if (!farmer) return res.status(404).json({ success: false })

    const context = await getFarmerContext(req.farmer.id)
    const searchContext = `${await performWebSearch(text, farmer)}\n${await getPlatformInsights(text, farmer)}`.trim()

    const { reply: rawResponse, provider } = await generateReplyWithFallback({
      farmer,
      context,
      searchContext,
      text,
      history
    })

    const { replyText, navigateTo, actionMatch } = cleanModelReply(rawResponse)
    if (actionMatch) await executeAction(actionMatch, req.farmer.id)

    const audio = await generateAudio(replyText.replace(/\*/g, ''))

    res.json({
        success: true,
        data: {
            reply: replyText, // Return raw text for UI
            navigate_to: navigateTo,
            audio,
            provider
        }
    })

  } catch (err) {
    console.error("Chat error:", err.message)
    const farmer = await Farmer.findById(req.farmer.id)
    const fallbackReply = localKannadaFallback(farmer, req.body?.text || "")
    const audio = await generateAudio(fallbackReply)
    res.json({
      success: true,
      data: {
        reply: fallbackReply,
        navigate_to: null,
        audio,
        provider: "local"
      }
    })
  }
})

// Legacy Voice Route (For direct audio uploads if needed fallback)
router.post("/voice", authMiddleware, upload.single("audio"), async (req, res) => {
  try {
    const farmer = await Farmer.findById(req.farmer.id)
    if (!farmer) return res.status(404).json({ success: false })

    const history = JSON.parse(req.body.history || "[]")

    if (!req.file?.buffer) {
      return res.json({
        success: true,
        data: {
          transcript: "",
          reply: "ರೈತರೇ, ಧ್ವನಿ ದಾಖಲೆ ಸಿಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಮಾತನಾಡಿ.",
          navigate_to: null,
          audio: await generateAudio("ರೈತರೇ, ಧ್ವನಿ ದಾಖಲೆ ಸಿಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಮಾತನಾಡಿ."),
          provider: "local"
        }
      })
    }

    const mimeType = req.file.mimetype || "audio/webm"
    const stt = await transcribeWithGroqFallback(req.file.buffer, mimeType)
    const transcript = stt.text

    if (!transcript) {
      const fallbackReply = "ರೈತರೇ, ನಿಮ್ಮ ಧ್ವನಿ ಸ್ಪಷ್ಟವಾಗಿ ಸಿಕ್ಕಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೈಕ್ ಹತ್ತಿರವಾಗಿ ನಿಧಾನವಾಗಿ ಮತ್ತೆ ಮಾತನಾಡಿ."
      return res.json({
        success: true,
        data: {
          transcript: "",
          reply: fallbackReply,
          navigate_to: null,
          audio: await generateAudio(fallbackReply),
          provider: "local",
          stt_error: stt.error || "NO_TRANSCRIPT"
        }
      })
    }

    const context = await getFarmerContext(req.farmer.id)
    const searchContext = `${await performWebSearch(transcript, farmer)}\n${await getPlatformInsights(transcript, farmer)}`.trim()

    const { reply: rawResponse, provider } = await generateReplyWithFallback({
      farmer,
      context,
      searchContext,
      text: transcript,
      history
    })

    const { replyText, navigateTo, actionMatch } = cleanModelReply(rawResponse)
    if (actionMatch) await executeAction(actionMatch, req.farmer.id)

    const audio = await generateAudio(replyText.replace(/\*/g, ""))

    res.json({
      success: true,
      data: {
        transcript,
        reply: replyText,
        navigate_to: navigateTo,
        audio,
        provider,
        stt_model: stt.model
      }
    })
  } catch (err) {
    console.error("Voice route error:", err.message)
    const fallbackReply = "ರೈತರೇ, ಧ್ವನಿ ಸೇವೆಯಲ್ಲಿ ತೊಂದರೆ ಇದೆ. ಈಗಗಾಗಿ ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ, ನಾನು ಉತ್ತರಿಸುತ್ತೇನೆ."
    res.json({
      success: true,
      data: {
        transcript: "",
        reply: fallbackReply,
        navigate_to: null,
        audio: await generateAudio(fallbackReply),
        provider: "local"
      }
    })
  }
})

module.exports = router
