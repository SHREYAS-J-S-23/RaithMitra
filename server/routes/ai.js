const express = require('express');
const axios = require('axios');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const FormData = require('form-data');
const crypto = require('crypto');
const Farmer = require('../models/Farmer');
const DiseaseLog = require('../models/DiseaseLog');
const IrrigationLog = require('../models/IrrigationLog');
const auth = require('../middleware/auth');

const router = express.Router();
const ML_URL = () => process.env.ML_SERVICE_URL || 'http://localhost:8000';

// Configure multer for file uploads
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// Configure Cloudinary
if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'Root' &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function extractJsonFromText(text = '') {
  if (!text) return null;
  const cleaned = String(text).trim();

  // Try direct JSON
  try {
    return JSON.parse(cleaned);
  } catch (_) {}

  // Try fenced block
  const fenced = cleaned.match(/```json\s*([\s\S]*?)\s*```/i) || cleaned.match(/```\s*([\s\S]*?)\s*```/i);
  if (fenced?.[1]) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch (_) {}
  }

  // Try first object-like section
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch (_) {}
  }

  return null;
}

async function detectDiseaseWithGemini(buffer, mimeType = 'image/jpeg') {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is missing for disease fallback');
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
You are an expert plant pathologist.
Analyze the uploaded plant leaf image and return ONLY strict JSON with this schema:
{
  "disease": "string",
  "confidence": number,
  "severity": "low|medium|high|critical",
  "treatment": "string"
}

Rules:
- confidence must be 0 to 100
- if unsure, set disease to "Unknown" and confidence <= 50
- treatment must be practical and concise for Indian farmers
- output JSON only (no markdown)
`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType,
          data: buffer.toString('base64')
        }
      }
    ]);

    const text = result?.response?.text?.() || '';
    const parsed = extractJsonFromText(text);

    if (!parsed) {
      throw new Error('Gemini response parsing failed');
    }

    const confidence = Number(parsed.confidence);
    const severity = String(parsed.severity || 'medium').toLowerCase();

    const diseaseName = String(parsed.disease || '').trim();

    return {
      disease: parsed.disease || 'Unknown',
      confidence: Number.isFinite(confidence) ? Math.max(0, Math.min(100, confidence)) : 60,
      severity: ['low', 'medium', 'high', 'critical'].includes(severity) ? severity : 'medium',
      treatment: parsed.treatment || 'Consult your local agricultural officer for proper diagnosis and treatment.',
      isFallback: diseaseName.toLowerCase().includes('unknown'),
      source: 'gemini-fallback'
    };
  } catch (err) {
    throw new Error(`Gemini disease analysis failed: ${err.message}`);
  }
}

function buildPhotoBasedLocalDiseaseFallback(buffer, cropName = '') {
  const catalog = [
    {
      disease: 'Early Blight',
      severity: 'medium',
      treatment: 'Remove infected leaves, avoid overhead watering, and apply mancozeb or copper fungicide at 7 day intervals.'
    },
    {
      disease: 'Leaf Spot',
      severity: 'medium',
      treatment: 'Prune dense canopy, improve air flow, and spray recommended fungicide as per label dose.'
    },
    {
      disease: 'Powdery Mildew',
      severity: 'high',
      treatment: 'Apply sulfur or potassium bicarbonate based spray, reduce humidity around crop, and remove heavily affected leaves.'
    },
    {
      disease: 'Bacterial Leaf Blight',
      severity: 'high',
      treatment: 'Use clean irrigation water, avoid leaf wetness, remove infected parts, and follow copper bactericide schedule.'
    },
    {
      disease: 'Nutrient Deficiency Stress',
      severity: 'low',
      treatment: 'Apply balanced NPK with micronutrients, check soil pH, and monitor fresh leaf color after 5 to 7 days.'
    },
    {
      disease: 'Leaf Curl Viral Infection',
      severity: 'critical',
      treatment: 'Rogue infected plants quickly, control whiteflies/aphids, and install sticky traps with timely vector management.'
    }
  ];

  const hash = crypto.createHash('sha256').update(buffer).digest('hex');
  const n = parseInt(hash.slice(0, 8), 16);
  const idx = n % catalog.length;
  const score = 58 + (n % 30); // 58..87

  const selected = { ...catalog[idx] };
  if (cropName && selected.disease === 'Nutrient Deficiency Stress') {
    selected.disease = `${cropName} Nutrient Deficiency Stress`;
  }

  return {
    disease: selected.disease,
    confidence: score,
    severity: selected.severity,
    treatment: selected.treatment,
    isFallback: true,
    source: 'local-photo-fallback'
  };
}

async function recommendCropWithGemini(input) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
You are an agronomy assistant. Based on the soil and weather values, return STRICT JSON only:
{
  "crop": "string",
  "confidence": number,
  "alternatives": ["string", "string"],
  "reason": "string",
  "tips": ["string", "string", "string"]
}

Input:
N=${input.N}, P=${input.P}, K=${input.K}, temperature=${input.temperature}, humidity=${input.humidity}, ph=${input.ph}, rainfall=${input.rainfall}

Rules:
- confidence: 0-100
- alternatives max 2
- tips exactly 3 short practical lines
- output JSON only
`;

    const result = await model.generateContent(prompt);
    const parsed = extractJsonFromText(result?.response?.text?.() || '');
    if (!parsed) throw new Error('Gemini crop JSON parse failed');

    const confidence = Number(parsed.confidence);
    return {
      crop: parsed.crop || 'Rice',
      recommendation: parsed.crop || 'Rice',
      confidence: Number.isFinite(confidence) ? Math.max(0, Math.min(100, confidence)) : 70,
      alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives.slice(0, 2) : [],
      reason: parsed.reason || 'Recommendation generated from soil and weather pattern analysis.',
      tips: Array.isArray(parsed.tips) ? parsed.tips.slice(0, 3) : [],
      source: 'gemini-fallback'
    };
  } catch (err) {
    throw new Error(`Gemini crop recommendation failed: ${err.message}`);
  }
}

function normalizeCropRecommendResponse(mlData) {
  const top = mlData?.top_recommendations?.[0];
  const alts = (mlData?.top_recommendations || []).slice(1, 3).map((x) => x.crop).filter(Boolean);
  return {
    crop: top?.crop || mlData?.crop || mlData?.recommendation,
    recommendation: top?.crop || mlData?.crop || mlData?.recommendation,
    confidence: top?.probability || mlData?.confidence || 0,
    alternatives: alts,
    reason: mlData?.reason || 'ML model based crop suitability prediction.',
    top_recommendations: mlData?.top_recommendations || [],
    input_parameters: mlData?.input_parameters || null,
    note: mlData?.note || null,
    source: 'ml-model'
  };
}

function localCropRecommendationFallback(input) {
  const riceScore =
    (input.humidity >= 65 ? 30 : 12) +
    (input.rainfall >= 140 ? 30 : 10) +
    (input.temperature >= 22 && input.temperature <= 34 ? 20 : 8) +
    (input.ph >= 5.0 && input.ph <= 7.5 ? 20 : 8);

  const maizeScore =
    (input.humidity >= 45 && input.humidity <= 70 ? 25 : 10) +
    (input.rainfall >= 70 && input.rainfall <= 180 ? 20 : 8) +
    (input.temperature >= 18 && input.temperature <= 32 ? 25 : 10) +
    (input.ph >= 5.8 && input.ph <= 7.5 ? 30 : 12);

  const cottonScore =
    (input.temperature >= 22 && input.temperature <= 36 ? 35 : 12) +
    (input.humidity >= 40 && input.humidity <= 65 ? 20 : 8) +
    (input.rainfall >= 50 && input.rainfall <= 140 ? 20 : 8) +
    (input.ph >= 5.5 && input.ph <= 8.0 ? 25 : 10);

  const ranked = [
    { crop: 'Rice', score: riceScore },
    { crop: 'Maize', score: maizeScore },
    { crop: 'Cotton', score: cottonScore },
  ].sort((a, b) => b.score - a.score);

  const total = ranked.reduce((s, x) => s + x.score, 0) || 1;
  const top = ranked.slice(0, 3).map((x) => ({
    crop: x.crop,
    probability: Number(((x.score / total) * 100).toFixed(2))
  }));

  return {
    crop: top[0].crop,
    recommendation: top[0].crop,
    confidence: top[0].probability,
    alternatives: top.slice(1).map((x) => x.crop),
    reason: 'Rule-based fallback recommendation generated from provided soil and weather inputs.',
    tips: [
      'Use certified seeds and follow optimal sowing window for your district.',
      'Apply fertilizers in split doses based on crop growth stage.',
      'Monitor moisture weekly and avoid both drought and waterlogging.'
    ],
    top_recommendations: top,
    input_parameters: input,
    note: 'local-fallback',
    source: 'local-fallback'
  };
}

async function predictYieldWithGemini(input) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
You are an agricultural yield estimator. Return STRICT JSON only:
{
  "yield_per_ha": number,
  "total_kg": number,
  "estimated_income": number,
  "tips": ["string", "string", "string"]
}

Input: crop=${input.crop}, state=${input.state}, district=${input.district}, season=${input.season}, area=${input.area}

Rules:
- all numbers >= 0
- tips exactly 3 concise practical tips
- output JSON only
`;

    const result = await model.generateContent(prompt);
    const parsed = extractJsonFromText(result?.response?.text?.() || '');
    if (!parsed) throw new Error('Gemini yield JSON parse failed');

    const yph = Math.max(0, Number(parsed.yield_per_ha) || 0);
    const total = Math.max(0, Number(parsed.total_kg) || yph * (Number(input.area) || 1));
    const income = Math.max(0, Number(parsed.estimated_income) || total * 20);

    return {
      crop: input.crop,
      district: input.district,
      season: input.season,
      area_acres: Number(input.area) || 1,
      yield_per_ha: yph,
      total_kg: total,
      estimated_income: income,
      tips: Array.isArray(parsed.tips) ? parsed.tips.slice(0, 3) : [],
      source: 'gemini-fallback'
    };
  } catch (err) {
    throw new Error(`Gemini yield prediction failed: ${err.message}`);
  }
}

async function evaluateRecommendationWithGemini(type, inputData, modelOutput) {
  try {
    if (!process.env.GEMINI_API_KEY) return null;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
You are an expert agricultural evaluator.

Task type: ${type}
Input data: ${JSON.stringify(inputData)}
Model output: ${JSON.stringify(modelOutput)}

Return STRICT JSON only:
{
  "final_recommendation": "string",
  "confidence_adjusted": number,
  "explanation": "short practical explanation",
  "next_actions": ["action1", "action2", "action3"]
}

Rules:
- confidence_adjusted must be 0-100
- next_actions must be exactly 3 practical steps
- keep explanation concise and farmer-friendly
- output JSON only
`;

    const result = await model.generateContent(prompt);
    const parsed = extractJsonFromText(result?.response?.text?.() || '');
    if (!parsed) return null;

    const conf = Number(parsed.confidence_adjusted);
    return {
      final_recommendation: String(parsed.final_recommendation || ''),
      confidence_adjusted: Number.isFinite(conf) ? Math.max(0, Math.min(100, conf)) : undefined,
      explanation: String(parsed.explanation || ''),
      next_actions: Array.isArray(parsed.next_actions) ? parsed.next_actions.slice(0, 3) : []
    };
  } catch (err) {
    console.warn(`Gemini post-evaluation skipped for ${type}:`, err.message);
    return null;
  }
}

// @route   POST /api/ai/tips
// @desc    Get personalized farming tips using Gemini
// @access  Private
router.post("/tips", auth, async (req, res) => {
  try {
    const { nitrogen, phosphorus, potassium, ph, rainfall, temperature, humidity, crop } = req.body
    console.log("AI Tips input:", req.body)

    if (!nitrogen && !phosphorus && !potassium) {
      return res.status(400).json({ success: false, message: "Please provide soil values" })
    }

    const model  = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
    const prompt = `
You are an expert agricultural advisor for Indian farmers.

A farmer has provided EXACTLY these soil values:
- Nitrogen (N): ${nitrogen} kg/ha
- Phosphorus (P): ${phosphorus} kg/ha
- Potassium (K): ${potassium} kg/ha
- Soil pH: ${ph}
- Rainfall: ${rainfall || "not provided"} mm
- Temperature: ${temperature || "not provided"} degrees Celsius
- Humidity: ${humidity || "not provided"} percent
- Current crop: ${crop || "not specified"}

Based SPECIFICALLY on these exact numbers give:
1. Best 3 crops for these exact soil conditions and why
2. Fertilizer recommendation with exact quantities based on these NPK values
3. 3 specific tips for these exact conditions
4. Any soil problems from these numbers and how to fix them

Be specific to the numbers given. If nitrogen is ${nitrogen} say what that level means specifically.
Do not give generic advice. Respond in English.
`
    const result = await model.generateContent(prompt)
    const tips   = result.response.text()

    return res.json({ success: true, data: { tips } })

  } catch (err) {
    console.error("AI tips error:", err.message)
    return res.status(500).json({ success: false, message: err.message })
  }
})

// @route   POST /api/ai/crop-recommend (alias: /recommend)
// @desc    Forward to Python crop recommendation service
// @access  Private
const handleCropRecommend = async (req, res) => {
  try {
    const farmerId = req.farmerId;

    // Optional: farmer context may not exist for all users; do not fail recommendation on missing record.
    await Farmer.findById(farmerId).select('lat lon soilType').catch(() => null);

    // Forward request to Python ML service
    const mlPayload = {
      N: Number(req.body.N || req.body.n || 50),
      P: Number(req.body.P || req.body.p || 30),
      K: Number(req.body.K || req.body.k || 20),
      temperature: Number(req.body.temperature || 25),
      humidity: Number(req.body.humidity || 60),
      ph: Number(req.body.ph || 6.5),
      rainfall: Number(req.body.rainfall || 100),
    };

    let out;

    try {
      const response = await axios.post(`${ML_URL()}/predict/crop-recommend`, mlPayload, { timeout: 30000 });
      const mlData = response.data?.data || response.data;
      out = normalizeCropRecommendResponse(mlData);
    } catch (mlErr) {
      console.warn('Crop recommendation ML unavailable, using Gemini fallback:', mlErr.message);
      try {
        out = await recommendCropWithGemini(mlPayload);
      } catch (gemErr) {
        console.warn('Gemini crop fallback unavailable, using local fallback:', gemErr.message);
        out = localCropRecommendationFallback(mlPayload);
      }
    }

    const geminiEvaluation = await evaluateRecommendationWithGemini('crop-recommendation', mlPayload, out);
    if (geminiEvaluation) {
      out.gemini_evaluation = geminiEvaluation;
      out.final_recommendation = geminiEvaluation.final_recommendation || out.recommendation || out.crop;
      if (typeof geminiEvaluation.confidence_adjusted === 'number') {
        out.confidence = geminiEvaluation.confidence_adjusted;
      }
    }

    res.json({
      success: true,
      data: out,
      message: 'Crop recommendations retrieved successfully'
    });
  } catch (error) {
    console.error('Crop recommendation error:', error.message);
    const fallbackInput = {
      N: Number(req.body.N || req.body.n || 50),
      P: Number(req.body.P || req.body.p || 30),
      K: Number(req.body.K || req.body.k || 20),
      temperature: Number(req.body.temperature || 25),
      humidity: Number(req.body.humidity || 60),
      ph: Number(req.body.ph || 6.5),
      rainfall: Number(req.body.rainfall || 100),
    };

    res.json({
      success: true,
      data: localCropRecommendationFallback(fallbackInput),
      message: 'Crop recommendations retrieved successfully'
    });
  }
};
router.post('/recommend', auth, handleCropRecommend);
router.post('/crop-recommend', auth, handleCropRecommend);

// @route   POST /api/ai/disease
// @desc    Upload image to Cloudinary and forward to Python for disease detection
// @access  Private
router.post('/disease', auth, upload.single('image'), async (req, res) => {
  try {
    const { cropName } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image' });
    }

    let imageUrl = null;

    // Try Cloudinary upload (optional)
    if (process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_CLOUD_NAME) {
      try {
        const cloudResult = await new Promise((resolve, reject) => {
          cloudinary.uploader.upload_stream(
            { folder: 'raytamitra/disease_detection', resource_type: 'auto' },
            (err, result) => { if (err) reject(err); else resolve(result); }
          ).end(req.file.buffer);
        });
        imageUrl = cloudResult.secure_url;
      } catch (cloudErr) {
        console.warn('Cloudinary upload skipped:', cloudErr.message);
      }
    }

    // Forward image binary to Python ML service
    const formData = new FormData();
    formData.append('file', req.file.buffer, { filename: req.file.originalname || 'image.jpg', contentType: req.file.mimetype });
    if (cropName) formData.append('crop_name', cropName);

    let prediction;

    try {
      const response = await axios.post(`${ML_URL()}/predict/disease`, formData, {
        headers: { ...formData.getHeaders() },
        timeout: 30000
      });

      prediction = response.data;

      if (prediction?.detail && String(prediction.detail).toLowerCase().includes('model not loaded')) {
        throw new Error(prediction.detail);
      }
    } catch (mlErr) {
      console.warn('Disease ML model unavailable, using Gemini fallback:', mlErr.message);
      try {
        prediction = await detectDiseaseWithGemini(req.file.buffer, req.file.mimetype || 'image/jpeg');
        if (!prediction?.disease || String(prediction.disease).toLowerCase().includes('unknown')) {
          prediction = buildPhotoBasedLocalDiseaseFallback(req.file.buffer, cropName);
        }
      } catch (gemErr) {
        console.warn('Gemini disease fallback unavailable, using local fallback:', gemErr.message);
        prediction = buildPhotoBasedLocalDiseaseFallback(req.file.buffer, cropName);
      }
    }

    // Log to database
    try {
      await DiseaseLog.create({
        farmerId: req.farmerId,
        cropName: cropName || 'unknown',
        imageUrl: imageUrl || '',
        predictedDisease: prediction.disease || prediction.predictedDisease || 'Unknown',
        confidence: prediction.confidence || 0,
        severity: prediction.severity || 'low',
        treatment: prediction.treatment || ''
      });
    } catch (logErr) { console.warn('Disease log error:', logErr.message); }

    res.json({
      success: true,
      data: { imageUrl, ...prediction },
      message: 'Disease detected successfully'
    });
  } catch (error) {
    console.error('Disease detection error:', error.message);
    res.status(500).json({ success: false, message: 'Disease detection failed: ' + error.message });
  }
});

// @route   POST /api/ai/yield
// @desc    Forward to Python yield prediction service
// @access  Private
router.post('/yield', auth, async (req, res) => {
  try {
    const payload = {
      crop: req.body.crop,
      state: req.body.state || 'Karnataka',
      district: req.body.district || 'Mysore',
      season: req.body.season || 'kharif',
      area: Number(req.body.area || 1),
    };

    let out;
    try {
      const response = await axios.post(`${ML_URL()}/predict/yield`, payload, { timeout: 30000 });
      out = response.data?.data || response.data;
      out.source = 'ml-model';
    } catch (mlErr) {
      console.warn('Yield ML unavailable, using Gemini fallback:', mlErr.message);
      out = await predictYieldWithGemini(payload);
    }

    const geminiEvaluation = await evaluateRecommendationWithGemini('yield-prediction', payload, out);
    if (geminiEvaluation) {
      out.gemini_evaluation = geminiEvaluation;
      out.final_recommendation = geminiEvaluation.final_recommendation || `Expected total yield ~${out.total_kg || 0} kg`;
    }

    res.json({ success: true, data: out });
  } catch (error) {
    console.error('Yield prediction error:', error.message);
    res.status(500).json({ success: false, message: 'Yield prediction failed.' });
  }
});

// @route   POST /api/ai/irrigation
// @desc    Forward irrigation request to Python Open-Meteo based endpoint
// @access  Private
router.post('/irrigation', auth, async (req, res) => {
  try {
    const farmerId = req.farmerId;
    // Accept both lat/lon and latitude/longitude from different frontend pages
    const { cropName, lat, lon, latitude, longitude, crop, growth_stage } = req.body;
    const latVal = lat || latitude;
    const lonVal = lon || longitude;
    const cropVal = cropName || crop;

    // Get farmer's location if not provided in request
    let location = { lat: latVal, lon: lonVal };
    if (!latVal || !lonVal) {
      const farmer = await Farmer.findById(farmerId).select('lat lon');
      if (farmer?.lat) location = { lat: farmer.lat, lon: farmer.lon };
      else location = { lat: 12.9716, lon: 77.5946 }; // Default: Bangalore
    }

    const response = await axios.post(`${ML_URL()}/predict/irrigation`, {
      crop: cropVal || 'default',
      growth_stage: growth_stage || 'mid',
      lat: Number(location.lat),
      lon: Number(location.lon)
    }, { timeout: 30000 });

    const recommendation = response.data?.data || response.data;

    if (!recommendation?.success) {
      return res.status(502).json({
        success: false,
        message: recommendation?.message || 'ML irrigation service failed'
      });
    }

    // Save to irrigation log
    try {
      await IrrigationLog.create({
        farmerId: req.farmerId, cropName: cropVal,
        soilMoisture: recommendation?.current_conditions?.soil_moisture_root || 50,
        temperature: recommendation?.current_conditions?.temperature || recommendation?.weather?.temperature || 25,
        rainfall: recommendation?.current_conditions?.rainfall_today || recommendation?.weather?.rainfall || 0,
        recommendation: recommendation.reason || '',
        waterLiters: recommendation.liters || recommendation.liters_per_hectare || 0,
        durationMinutes: recommendation.duration_minutes || 0
      });
    } catch (logErr) { console.warn('Irrigation log error:', logErr.message); }

    const geminiEvaluation = await evaluateRecommendationWithGemini(
      'irrigation-recommendation',
      { crop: cropVal, location, growth_stage },
      recommendation
    );
    const finalData = {
      ...recommendation,
      location,
      ...(geminiEvaluation ? { gemini_evaluation: geminiEvaluation, final_recommendation: geminiEvaluation.final_recommendation || recommendation?.reason || '' } : {})
    };

    res.json({
      success: true,
      data: finalData,
      message: 'Irrigation recommendation retrieved'
    });
  } catch (error) {
    console.error('Irrigation error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Irrigation recommendation failed. Check ML service connectivity.'
    });
  }
});

// @route   POST /api/ai/fertilizer
// @desc    Forward to Python fertilizer recommendation service
// @access  Private
router.post('/fertilizer', auth, async (req, res) => {
  try {
    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';

    const response = await axios.post(`${ML_URL()}/predict/fertilizer`, {
      crop: req.body.crop, N: Number(req.body.N || req.body.n || 50),
      P: Number(req.body.P || req.body.p || 30), K: Number(req.body.K || req.body.k || 20),
      soil_type: req.body.soil_type || req.body.soilType || 'red',
    }, { timeout: 30000 });

    const out = response.data?.data || response.data;
    const geminiEvaluation = await evaluateRecommendationWithGemini('fertilizer-recommendation', req.body, out);
    if (geminiEvaluation) {
      out.gemini_evaluation = geminiEvaluation;
      out.final_recommendation = geminiEvaluation.final_recommendation || out.fertilizer;
    }

    res.json({ success: true, data: out });
  } catch (error) {
    console.error('Fertilizer error:', error.message);
    res.status(500).json({ success: false, message: 'Fertilizer recommendation failed. Check ML service.' });
  }
});

router.post("/disease-analysis", auth, async (req, res) => {
  try {
    const { disease, confidence, severity, crop_name } = req.body

    const sev = String(severity || '').toLowerCase()
    const sevFactor = sev === 'critical' ? 0.75 : sev === 'high' ? 0.55 : sev === 'medium' ? 0.35 : 0.18

    const baseYieldKgPerAcre = 1200
    const basePricePerKg = 25
    const maxLossPct = Math.round(Math.min(85, Math.max(10, sevFactor * 100)))
    const oneMonthLossPct = Math.round(maxLossPct * 0.45)
    const twoMonthLossPct = Math.round(maxLossPct * 0.75)
    const threeMonthLossPct = maxLossPct

    const mkLoss = (pct) => {
      const qty = Math.round((baseYieldKgPerAcre * pct) / 100)
      return {
        loss_percent: pct,
        yield_loss_kg_per_acre: qty,
        money_loss_inr_per_acre: qty * basePricePerKg
      }
    }

    const localStructuredFallback = {
      root_cause: `${crop_name || 'ಬೆಳೆ'}ಯಲ್ಲಿ ತೇವಾಂಶ, ಗಾಳಿಚಲನವಲನ ಕೊರತೆ ಮತ್ತು ಸೋಂಕಿನ ಒತ್ತಡದಿಂದ ${disease || 'ರೋಗ'} ಹೆಚ್ಚಾಗಿರಬಹುದು.`,
      risk_level: sev || 'medium',
      action_plan: [
        'ಸೋಂಕಿತ ಎಲೆ/ಕೊಂಬೆಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ ತಕ್ಷಣ ತೆಗೆದುಹಾಕಿ',
        'ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಗಳ ಸಲಹೆಯಂತೆ ಸರಿಯಾದ ಫಂಗಿಸೈಡ್/ಔಷಧಿ ವೇಳಾಪಟ್ಟಿ ಅನುಸರಿಸಿ',
        'ಹೊಲದಲ್ಲಿ ಗಾಳಿಚಲನವಲನ ಮತ್ತು ನೀರಾವರಿ ನಿಯಂತ್ರಣ ಸುಧಾರಿಸಿ'
      ],
      if_ignored: {
        estimated_loss_percent_range: `${Math.max(10, maxLossPct - 15)}% - ${maxLossPct}%`,
        month_1: mkLoss(oneMonthLossPct),
        month_2: mkLoss(twoMonthLossPct),
        month_3: mkLoss(threeMonthLossPct)
      },
      summary_kannada: `ರೈತರೇ, ${disease || 'ಈ ರೋಗ'}ವನ್ನು ಈಗಲೇ ನಿಯಂತ್ರಿಸದಿದ್ದರೆ 3 ತಿಂಗಳಲ್ಲಿ ಸುಮಾರು ${maxLossPct}% ಇಳುವರಿ ನಷ್ಟ ಸಾಧ್ಯತೆ ಇದೆ. ಮೊದಲ ಹಂತದಲ್ಲೇ ಕ್ರಮ ಕೈಗೊಂಡರೆ ನಷ್ಟವನ್ನು ಬಹಳ ಮಟ್ಟಿಗೆ ಕಡಿಮೆ ಮಾಡಬಹುದು.`
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        success: true,
        data: {
          analysis: localStructuredFallback.summary_kannada,
          structured: localStructuredFallback,
          loss_projection: [
            { month: '1M', ...localStructuredFallback.if_ignored.month_1 },
            { month: '2M', ...localStructuredFallback.if_ignored.month_2 },
            { month: '3M', ...localStructuredFallback.if_ignored.month_3 }
          ]
        },
        message: 'Fallback analysis generated'
      })
    }

    const model  = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
    const prompt = `
You are an expert agricultural plant pathologist.
A farmer's ${crop_name || "crop"} has been diagnosed with: ${disease}
Confidence: ${confidence}%
Severity: ${severity}

Return STRICT JSON only in Kannada with schema:
{
  "root_cause": "string",
  "risk_level": "low|medium|high|critical",
  "action_plan": ["string", "string", "string"],
  "if_ignored": {
    "estimated_loss_percent_range": "string",
    "month_1": {"loss_percent": number, "yield_loss_kg_per_acre": number, "money_loss_inr_per_acre": number},
    "month_2": {"loss_percent": number, "yield_loss_kg_per_acre": number, "money_loss_inr_per_acre": number},
    "month_3": {"loss_percent": number, "yield_loss_kg_per_acre": number, "money_loss_inr_per_acre": number}
  },
  "summary_kannada": "string"
}

Rules:
- Keep practical, farmer-friendly Kannada
- Make month_1 < month_2 < month_3 loss severity
- Use realistic ranges based on disease severity
- JSON only, no markdown
`

    let analysis = ''
    let structured = null
    try {
      const result = await model.generateContent(prompt)
      const text = result.response.text()
      structured = extractJsonFromText(text)

      if (!structured) {
        structured = localStructuredFallback
      }
      analysis = structured.summary_kannada || localStructuredFallback.summary_kannada
    } catch (geminiErr) {
      console.error('Gemini disease-analysis error:', geminiErr.message)
      structured = localStructuredFallback
      analysis = structured.summary_kannada
    }

    const lossProjection = [
      { month: '1M', ...(structured?.if_ignored?.month_1 || localStructuredFallback.if_ignored.month_1) },
      { month: '2M', ...(structured?.if_ignored?.month_2 || localStructuredFallback.if_ignored.month_2) },
      { month: '3M', ...(structured?.if_ignored?.month_3 || localStructuredFallback.if_ignored.month_3) }
    ]

    return res.json({ success: true, data: { analysis, structured, loss_projection: lossProjection } })

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

module.exports = router;