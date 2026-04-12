import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sprout, FlaskConical, TrendingUp, Lightbulb } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getTranslation, formatCurrency } from '../utils/helpers';
import api from '../api/axiosInstance';

const SOIL_TYPES = [
  { value: 'red', label: 'Red / Red Soil' },
  { value: 'black', label: 'Black / Black Soil' },
  { value: 'alluvial', label: 'Alluvial Soil' },
  { value: 'laterite', label: 'Laterite Soil' },
  { value: 'sandy', label: 'Sandy Soil' },
];

// Updated crops list now includes the 5 new ML-supported crops
const CROPS = [
  'Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane',
  'Tomato', 'Potato', 'Soybean', 'Jowar', 'Bajra',
  'Tur', 'Groundnut', 'Chickpea', 'Lentil', 'Banana',
  'Mango', 'Orange', 'Coffee', 'Coconut', 'Jute',
];
const SEASONS = ['kharif', 'rabi', 'zaid'];

const TABS = [
  { key: 'crop',       icon: Sprout,       label: 'Crop Advice',   labelKn: 'Bele Salahe' },
  { key: 'fertilizer', icon: FlaskConical, label: 'Fertilizer',    labelKn: 'Gobbara' },
  { key: 'yield',      icon: TrendingUp,   label: 'Yield Predict', labelKn: 'Iluvaari' },
];

// Emoji map for recognised crop names
const CROP_EMOJI = {
  rice: '&#127806;', wheat: '&#127806;', maize: '&#127789;', cotton: '&#9729;',
  sugarcane: '&#127787;', tomato: '&#127813;', potato: '&#129040;', soybean: '&#129387;',
  banana: '&#127820;', mango: '&#129389;', apple: '&#127822;', grapes: '&#127815;',
  orange: '&#127818;', coconut: '&#129381;', coffee: '&#9749;', jute: '&#127807;',
  lentil: '&#127807;', chickpea: '&#127807;', watermelon: '&#127817;', muskmelon: '&#127822;',
  papaya: '&#127822;', pomegranate: '&#127815;', default: '&#127807;',
};
const getCropEmoji = (name = '') => {
  const key = name.toLowerCase();
  const code = CROP_EMOJI[key] || CROP_EMOJI.default;
  return <span dangerouslySetInnerHTML={{ __html: code }} />;
};

const getDummyRecommendation = (endpoint, data = {}) => {
  if (endpoint === 'crop-recommend') {
    return {
      mock: true,
      crop: 'Rice',
      recommendation: 'Rice',
      confidence: 86,
      reason: 'Based on soil nutrients and weather values, rice is suitable for stable yield.',
      alternatives: ['Maize', 'Groundnut'],
      top_recommendations: [
        { crop: 'rice',  probability: 86 },
        { crop: 'maize', probability:  9 },
        { crop: 'jute',  probability:  5 },
      ],
      tips: [
        'Use certified seeds and maintain proper plant spacing.',
        'Split nitrogen dose across growth stages for better uptake.',
        'Monitor field moisture weekly and avoid water stress.',
      ],
    };
  }
  if (endpoint === 'fertilizer') {
    return {
      mock: true,
      fertilizer: `${data.crop || 'Rice'} NPK Mix`,
      recommendation: `${data.crop || 'Rice'} NPK Mix`,
      quantity: 120,
      tips: [
        'Apply basal dose at sowing time for early root development.',
        'Top-dress remaining dose after 25-30 days.',
        'Irrigate lightly after fertilizer application.',
      ],
    };
  }
  return {
    mock: true,
    yield_per_ha: 4200,
    predicted_yield: 4200,
    total_kg: Math.round((Number(data.area) || 2) * 1050),
    estimated_income: Math.round((Number(data.area) || 2) * 42000),
    tips: [
      'Use timely weed control in the first 30 days.',
      'Maintain balanced NPK and micronutrient support.',
      'Monitor pest incidence and spray only when threshold is crossed.',
    ],
  };
};

// Animated confidence progress bar for each crop in top-3
const ConfidenceBar = ({ crop, probability, rank }) => {
  const palette = [
    { bar: 'bg-green-500', bg: 'bg-green-50',  text: 'text-green-800',  border: 'border-green-200'  },
    { bar: 'bg-blue-400',  bg: 'bg-blue-50',   text: 'text-blue-800',   border: 'border-blue-200'   },
    { bar: 'bg-amber-400', bg: 'bg-amber-50',  text: 'text-amber-800',  border: 'border-amber-200'  },
  ];
  const c   = palette[rank] || palette[2];
  const pct = Math.max(0, Math.min(100, Number(probability) || 0));

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.12 }}
      className={`flex items-center gap-3 rounded-xl p-3 border ${c.bg} ${c.border}`}
    >
      <span className="text-2xl">{getCropEmoji(crop)}</span>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-1">
          <span className={`font-semibold capitalize text-sm ${c.text}`}>{crop}</span>
          <span className={`text-xs font-bold ${c.text}`}>{pct.toFixed(1)}%</span>
        </div>
        <div className="h-2 rounded-full bg-white/70 overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${c.bar}`}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.7, delay: rank * 0.12, ease: 'easeOut' }}
          />
        </div>
      </div>
      {rank === 0 && (
        <span className="text-[10px] font-bold bg-green-600 text-white px-1.5 py-0.5 rounded-full shrink-0">
          TOP
        </span>
      )}
    </motion.div>
  );
};

const Recommendations = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const initialTab   = ['crop','fertilizer','yield'].includes(requestedTab) ? requestedTab : 'crop';
  const [tab, setTab]     = useState(initialTab);
  const cropOnlyMode  = requestedTab === 'crop';
  const yieldOnlyMode = requestedTab === 'yield';
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const { language } = useAuthStore();

  const [cropForm,  setCropForm]  = useState({ N:50, P:30, K:20, ph:6.5, rainfall:100, temperature:25, humidity:60 });
  const [fertForm,  setFertForm]  = useState({ N:50, P:30, K:20, crop:'Rice', soil_type:'red' });
  const [yieldForm, setYieldForm] = useState({ state:'Karnataka', district:'Mysore', crop:'Rice', season:'kharif', area:2 });

  const call = async (endpoint, data) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post(`/ai/${endpoint}`, data);
      setResult(res.data.data || res.data);
    } catch {
      setResult(getDummyRecommendation(endpoint, data));
    } finally {
      setLoading(false);
    }
  };

  const getAITips = async () => {
    if (!cropForm.N || !cropForm.P || !cropForm.K || !cropForm.ph) {
      alert('Please fill all soil values first');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/ai/tips', {
        nitrogen:    Number(cropForm.N),
        phosphorus:  Number(cropForm.P),
        potassium:   Number(cropForm.K),
        ph:          Number(cropForm.ph),
        rainfall:    Number(cropForm.rainfall)    || 0,
        temperature: Number(cropForm.temperature) || 0,
        humidity:    Number(cropForm.humidity)    || 0,
        crop: '',
      });
      setResult({ aiAdvice: res.data.data.tips });
    } catch (err) {
      console.error(err);
      alert('Failed to get AI tips. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (tab === 'crop')       call('crop-recommend', cropForm);
    else if (tab === 'fertilizer') call('fertilizer', fertForm);
    else                      call('yield', yieldForm);
  };

  const switchTab = (nextTab) => {
    if (cropOnlyMode  && nextTab !== 'crop')  return;
    if (yieldOnlyMode && nextTab !== 'yield') return;
    setTab(nextTab);
    setResult(null);
    setSearchParams({ tab: nextTab });
  };

  const visibleTabs = cropOnlyMode
    ? TABS.filter((t) => t.key === 'crop')
    : yieldOnlyMode
      ? TABS.filter((t) => t.key === 'yield')
      : TABS;

  // Slider + label helper
  const NF = ({ label, value, onChange, min = 0, max = 200, step = 1 }) => (
    <div className="form-group">
      <div className="flex justify-between">
        <label className="form-label">{label}</label>
        <span className="text-sm font-semibold text-primary-600">{value}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step}
        className="w-full accent-primary-600" value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );

  // Build top-3 array from whatever shape the API returns
  const getTopRecs = (res) => {
    if (res?.top_recommendations?.length > 0) return res.top_recommendations;
    const crop = res?.crop || res?.recommendation;
    if (crop) return [{ crop, probability: res?.confidence || 0 }];
    return [];
  };

  // Source badge label
  const sourceBadge = (source) => {
    if (!source) return null;
    if (source === 'ml-model')       return { label: 'ML Model',  cls: 'bg-green-100 text-green-700'  };
    if (source === 'gemini-fallback') return { label: 'Gemini AI', cls: 'bg-purple-100 text-purple-700' };
    return { label: 'Fallback', cls: 'bg-gray-100 text-gray-600' };
  };

  return (
    <div className="space-y-5 pb-mobile">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {getTranslation(language, 'recommendations')}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {language === 'kn' ? 'AI aadhaarita krushi salahe' : 'AI-powered agricultural recommendations'}
        </p>
      </div>

      {/* Tab bar */}
      <div className="tab-bar">
        {visibleTabs.map((t) => (
          <button
            key={t.key}
            onClick={() => switchTab(t.key)}
            className={`tab-btn flex items-center justify-center gap-1.5 ${
              tab === t.key ? 'tab-btn-active' : 'tab-btn-inactive'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {language === 'kn' ? t.labelKn : t.label}
            </span>
          </button>
        ))}
      </div>

      {/* Input form */}
      <div className="card">
        <form onSubmit={submit} className="space-y-4">

          {/* Crop tab */}
          {tab === 'crop' && (
            <motion.div key="crop" initial={{ opacity:0 }} animate={{ opacity:1 }} className="space-y-3">
              <p className="text-sm text-gray-600 font-medium mb-2">
                {language === 'kn' ? 'Mannina & Havamana maahiti namoodisi:' : 'Enter soil & climate data:'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <NF label="Nitrogen (N)"  value={cropForm.N}    onChange={(v) => setCropForm((f) => ({ ...f, N: v }))}    max={150} />
                <NF label="Phosphorus (P)" value={cropForm.P}   onChange={(v) => setCropForm((f) => ({ ...f, P: v }))}    max={145} />
                <NF label="Potassium (K)" value={cropForm.K}    onChange={(v) => setCropForm((f) => ({ ...f, K: v }))}    max={210} />
                <NF label="pH"            value={cropForm.ph}   onChange={(v) => setCropForm((f) => ({ ...f, ph: v }))}   min={3} max={9} step={0.1} />
                <NF label={language === 'kn' ? 'Male (mm)' : 'Rainfall (mm)'}
                    value={cropForm.rainfall}    onChange={(v) => setCropForm((f) => ({ ...f, rainfall: v }))}    min={20} max={300} />
                <NF label={language === 'kn' ? 'Taapamaana (C)' : 'Temperature (C)'}
                    value={cropForm.temperature} onChange={(v) => setCropForm((f) => ({ ...f, temperature: v }))} min={8}  max={45}  />
                <NF label={language === 'kn' ? 'Aardrate (%)' : 'Humidity (%)'}
                    value={cropForm.humidity}    onChange={(v) => setCropForm((f) => ({ ...f, humidity: v }))}    min={20} max={100} />
              </div>
            </motion.div>
          )}

          {/* Fertilizer tab */}
          {tab === 'fertilizer' && (
            <motion.div key="fertilizer" initial={{ opacity:0 }} animate={{ opacity:1 }} className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">{language === 'kn' ? 'Bele' : 'Crop'}</label>
                  <select className="form-input" value={fertForm.crop}
                    onChange={(e) => setFertForm((f) => ({ ...f, crop: e.target.value }))}>
                    {CROPS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{getTranslation(language, 'soilType')}</label>
                  <select className="form-input" value={fertForm.soil_type}
                    onChange={(e) => setFertForm((f) => ({ ...f, soil_type: e.target.value }))}>
                    {SOIL_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              </div>
              <NF label="Soil N" value={fertForm.N} onChange={(v) => setFertForm((f) => ({ ...f, N: v }))} max={150} />
              <NF label="Soil P" value={fertForm.P} onChange={(v) => setFertForm((f) => ({ ...f, P: v }))} max={145} />
              <NF label="Soil K" value={fertForm.K} onChange={(v) => setFertForm((f) => ({ ...f, K: v }))} max={210} />
            </motion.div>
          )}

          {/* Yield tab */}
          {tab === 'yield' && (
            <motion.div key="yield" initial={{ opacity:0 }} animate={{ opacity:1 }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">{language === 'kn' ? 'Bele' : 'Crop'}</label>
                  <select className="form-input" value={yieldForm.crop}
                    onChange={(e) => setYieldForm((f) => ({ ...f, crop: e.target.value }))}>
                    {CROPS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{language === 'kn' ? 'Hangaamu' : 'Season'}</label>
                  <select className="form-input" value={yieldForm.season}
                    onChange={(e) => setYieldForm((f) => ({ ...f, season: e.target.value }))}>
                    {SEASONS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{language === 'kn' ? 'Jille' : 'District'}</label>
                  <input className="form-input" placeholder="Mysore" value={yieldForm.district}
                    onChange={(e) => setYieldForm((f) => ({ ...f, district: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">{language === 'kn' ? 'Ekre' : 'Area (acres)'}</label>
                  <input type="number" step="0.1" min="0.1" className="form-input"
                    value={yieldForm.area}
                    onChange={(e) => setYieldForm((f) => ({ ...f, area: e.target.value }))} />
                </div>
              </div>
            </motion.div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
            {loading ? (
              <>
                <span className="loading-spinner w-5 h-5 border-white mr-2" />
                {language === 'kn' ? 'Lekka haakalaagatide...' : 'Calculating...'}
              </>
            ) : (
              <>
                <Lightbulb className="w-5 h-5 mr-2" />
                {language === 'kn' ? 'AI Salahe Padeyiri' : 'Get AI Recommendation'}
              </>
            )}
          </button>
        </form>
      </div>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity:0, y:20 }}
            animate={{ opacity:1, y:0 }}
            exit={{ opacity:0 }}
            className="card space-y-4"
          >
            {/* Result header */}
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-primary-600" />
              </div>
              <h3 className="font-semibold text-gray-800">
                {language === 'kn' ? 'AI Shiphaarasu' : 'AI Recommendation'}
              </h3>
              <div className="ml-auto flex gap-1.5 flex-wrap justify-end">
                {result.mock && (
                  <span className="badge badge-warning text-xs">
                    {language === 'kn' ? 'Demo' : 'Demo'}
                  </span>
                )}
                {result.source && !result.mock && (() => {
                  const b = sourceBadge(result.source);
                  return b ? (
                    <span className={`badge text-xs ${b.cls}`}>{b.label}</span>
                  ) : null;
                })()}
              </div>
            </div>

            {/* ── CROP tab results ── */}
            {tab === 'crop' && (
              <div className="space-y-4">

                {/* Hero card: best crop */}
                {(result.crop || result.recommendation) && (
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 text-center border border-green-100">
                    <p className="text-5xl mb-2">{getCropEmoji(result.crop || result.recommendation)}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">
                      {language === 'kn' ? 'Atyuttama Shiphaarasu' : 'Best Recommended Crop'}
                    </p>
                    <p className="text-2xl font-bold text-green-800 capitalize">
                      {result.final_recommendation || result.crop || result.recommendation}
                    </p>
                    {result.confidence != null && (
                      <div className="mt-2 flex items-center justify-center gap-1.5">
                        <div className="h-2 w-24 bg-green-200 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-green-500 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, result.confidence)}%` }}
                            transition={{ duration: 0.8 }}
                          />
                        </div>
                        <span className="text-sm font-semibold text-green-700">
                          {Number(result.confidence).toFixed(1)}%
                        </span>
                        <span className="text-xs text-gray-500">
                          {language === 'kn' ? 'vishvaasa' : 'confidence'}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Top-3 confidence bars */}
                {getTopRecs(result).length > 1 && (
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                      {language === 'kn' ? 'Ella Shiphaarasugalu' : 'All Recommendations'}
                    </p>
                    <div className="space-y-2">
                      {getTopRecs(result).slice(0, 3).map((rec, i) => (
                        <ConfidenceBar key={i} crop={rec.crop} probability={rec.probability} rank={i} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Reason */}
                {result.reason && (
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 border border-gray-100">
                    {result.reason}
                  </p>
                )}

                {/* Alternative crops */}
                {result.alternatives?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      {language === 'kn' ? 'Itara Aykegalu:' : 'Alternatives:'}
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      {result.alternatives.map((a, i) => (
                        <span key={i} className="inline-flex items-center gap-1 badge badge-success capitalize">
                          {getCropEmoji(a)} {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gemini AI evaluation block */}
                {result.gemini_evaluation && (
                  <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-4 border border-purple-100">
                    <p className="text-sm font-semibold text-purple-800 mb-2">
                      Gemini AI Evaluation
                    </p>
                    {result.gemini_evaluation.explanation && (
                      <p className="text-sm text-purple-700 mb-3">
                        {result.gemini_evaluation.explanation}
                      </p>
                    )}
                    {result.gemini_evaluation.next_actions?.length > 0 && (
                      <ul className="space-y-1.5">
                        {result.gemini_evaluation.next_actions.map((action, i) => (
                          <li key={i} className="text-sm text-purple-700 flex items-start gap-2">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                            {action}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {/* Farming tips */}
                {result.tips?.length > 0 && (
                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                    <p className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
                      <Lightbulb className="w-3 h-3" />
                      {language === 'kn' ? 'Krushi Salahe:' : 'Farming Tips:'}
                    </p>
                    <ul className="space-y-1">
                      {result.tips.map((t, i) => (
                        <li key={i} className="text-sm text-blue-700 flex items-start gap-2">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-blue-400 shrink-0" />
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Free-text AI advice */}
                {result.aiAdvice && (
                  <div className="bg-purple-50 p-3 rounded-lg border border-purple-100">
                    <p className="text-sm font-semibold text-purple-800 mb-2 flex items-center gap-2">
                      <Lightbulb className="w-3 h-3" />
                      {language === 'kn' ? 'AI Salahe:' : 'Smart AI Advice:'}
                    </p>
                    <div className="text-sm text-purple-700 whitespace-pre-line">
                      {result.aiAdvice}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── FERTILIZER tab results ── */}
            {tab === 'fertilizer' && (
              <div className="space-y-3">
                <div className="bg-yellow-50 rounded-xl p-4 text-center">
                  <p className="text-4xl mb-2">&#127807;</p>
                  <p className="text-sm text-gray-600 mb-1">
                    {language === 'kn' ? 'Shiphaarasu Gobbara' : 'Recommended Fertilizer'}
                  </p>
                  <p className="text-2xl font-bold text-earth-600">
                    {result.fertilizer || result.recommendation}
                  </p>
                  {result.quantity && (
                    <p className="text-sm text-gray-500 mt-1">{result.quantity} kg/ha</p>
                  )}
                </div>
                {result.gemini_evaluation?.explanation && (
                  <p className="text-sm text-purple-700 bg-purple-50 rounded-lg p-3 border border-purple-100">
                    {result.gemini_evaluation.explanation}
                  </p>
                )}
                {result.tips?.map((t, i) => (
                  <p key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-primary-500">-</span>{t}
                  </p>
                ))}
              </div>
            )}

            {/* ── YIELD tab results ── */}
            {tab === 'yield' && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-blue-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500">{language === 'kn' ? 'kg/hectare' : 'kg/ha'}</p>
                    <p className="text-xl font-bold text-blue-700">
                      {result.yield_per_ha || result.predicted_yield}
                    </p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500">{language === 'kn' ? 'Ottu kg' : 'Total kg'}</p>
                    <p className="text-xl font-bold text-green-700">{result.total_kg || '--'}</p>
                  </div>
                  <div className="bg-primary-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500">{language === 'kn' ? 'Andaaju Aadaaya' : 'Est. Income'}</p>
                    <p className="text-lg font-bold text-primary-700">
                      {result.estimated_income ? formatCurrency(result.estimated_income) : '--'}
                    </p>
                  </div>
                </div>
                {result.gemini_evaluation?.explanation && (
                  <p className="text-sm text-purple-700 bg-purple-50 rounded-lg p-3 border border-purple-100">
                    {result.gemini_evaluation.explanation}
                  </p>
                )}
                {result.tips?.map((t, i) => (
                  <p key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-primary-500">-</span>{t}
                  </p>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Recommendations;
