import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sprout, FlaskConical, TrendingUp, Lightbulb, RefreshCw } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getTranslation, formatCurrency, showToast } from '../utils/helpers';
import api from '../api/axiosInstance';

const SOIL_TYPES = [
  { value: 'red', label: 'Red / ಕೆಂಪು' },
  { value: 'black', label: 'Black / ಕಪ್ಪು' },
  { value: 'alluvial', label: 'Alluvial / ಮೆಕ್ಕಲು' },
  { value: 'laterite', label: 'Laterite / ಲ್ಯಾಟರೈಟ್' },
  { value: 'sandy', label: 'Sandy / ಮರಳು' },
];
const CROPS = ['Rice', 'Wheat', 'Cotton', 'Maize', 'Sugarcane', 'Tomato', 'Jowar', 'Bajra', 'Tur', 'Groundnut'];
const SEASONS = ['kharif', 'rabi', 'zaid'];

const TABS = [
  { key: 'crop', icon: Sprout, label: 'Crop Advice', labelKn: 'ಬೆಳೆ ಸಲಹೆ' },
  { key: 'fertilizer', icon: FlaskConical, label: 'Fertilizer', labelKn: 'ಗೊಬ್ಬರ' },
  { key: 'yield', icon: TrendingUp, label: 'Yield Predict', labelKn: 'ಇಳುವರಿ' },
];

const Recommendations = () => {
  const [tab, setTab] = useState('crop');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { language } = useAuthStore();

  const [cropForm, setCropForm] = useState({ N: 50, P: 30, K: 20, ph: 6.5, rainfall: 100, temperature: 25, humidity: 60 });
  const [fertForm, setFertForm] = useState({ N: 50, P: 30, K: 20, crop: 'Rice', soil_type: 'red' });
  const [yieldForm, setYieldForm] = useState({ state: 'Karnataka', district: 'Mysore', crop: 'Rice', season: 'kharif', area: 2 });

  const call = async (endpoint, data) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post(`/ai/${endpoint}`, data);
      setResult(res.data.data || res.data);
    } catch {
      showToast(language === 'kn' ? 'ಸಲಹೆ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ' : 'Failed to get recommendation', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getAITips = async () => {
    if (!cropForm.N || !cropForm.P || !cropForm.K || !cropForm.ph) {
      alert("Please fill all soil values first")
      return
    }
    setLoading(true)
    try {
      const res = await api.post("/ai/tips", {
        nitrogen:    Number(cropForm.N),
        phosphorus:  Number(cropForm.P),
        potassium:   Number(cropForm.K),
        ph:          Number(cropForm.ph),
        rainfall:    Number(cropForm.rainfall) || 0,
        temperature: Number(cropForm.temperature) || 0,
        humidity:    Number(cropForm.humidity) || 0,
        crop:        ""
      })
      setResult({ aiAdvice: res.data.data.tips })
    } catch (err) {
      console.error(err)
      alert("Failed to get AI tips. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const submit = (e) => {
    e.preventDefault();
    if (tab === 'crop') call('crop-recommend', cropForm);
    else if (tab === 'fertilizer') call('fertilizer', fertForm);
    else call('yield', yieldForm);
  };

  const NF = ({ label, value, onChange, min = 0, max = 200, step = 1 }) => (
    <div className="form-group">
      <div className="flex justify-between">
        <label className="form-label">{label}</label>
        <span className="text-sm font-semibold text-primary-600">{value}</span>
      </div>
      <input type="range" min={min} max={max} step={step} className="w-full accent-primary-600" value={value} onChange={e => onChange(Number(e.target.value))} />
    </div>
  );

  return (
    <div className="space-y-5 pb-mobile">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{getTranslation(language, 'recommendations')}</h1>
        <p className="text-sm text-gray-500 mt-1">{language === 'kn' ? 'AI ಆಧಾರಿತ ಕೃಷಿ ಸಲಹೆಗಳು' : 'AI-powered agricultural recommendations'}</p>
      </div>

      {/* Tab Bar */}
      <div className="tab-bar">
        {TABS.map(t => (
          <button key={t.key} onClick={() => { setTab(t.key); setResult(null); }}
            className={`tab-btn flex items-center justify-center gap-1.5 ${tab === t.key ? 'tab-btn-active' : 'tab-btn-inactive'}`}>
            <t.icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{language === 'kn' ? t.labelKn : t.label}</span>
          </button>
        ))}
      </div>

      {/* Forms */}
      <div className="card">
        <form onSubmit={submit} className="space-y-4">
          {tab === 'crop' && (
            <motion.div key="crop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <p className="text-sm text-gray-600 font-medium mb-2">{language === 'kn' ? 'ಮಣ್ಣಿನ ಮತ್ತು ಹವಾಮಾನ ಮಾಹಿತಿ ನಮೂದಿಸಿ:' : 'Enter soil & climate data:'}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <NF label="Nitrogen (N)" value={cropForm.N} onChange={v => setCropForm(f => ({ ...f, N: v }))} max={140} />
                <NF label="Phosphorus (P)" value={cropForm.P} onChange={v => setCropForm(f => ({ ...f, P: v }))} max={145} />
                <NF label="Potassium (K)" value={cropForm.K} onChange={v => setCropForm(f => ({ ...f, K: v }))} max={205} />
                <NF label="pH" value={cropForm.ph} step={0.1} min={3} max={9} onChange={v => setCropForm(f => ({ ...f, ph: v }))} />
                <NF label={language === 'kn' ? 'ಮಳೆ (mm)' : 'Rainfall (mm)'} value={cropForm.rainfall} min={20} max={300} onChange={v => setCropForm(f => ({ ...f, rainfall: v }))} />
                <NF label={language === 'kn' ? 'ತಾಪಮಾನ (°C)' : 'Temperature (°C)'} value={cropForm.temperature} min={8} max={45} onChange={v => setCropForm(f => ({ ...f, temperature: v }))} />
              </div>
            </motion.div>
          )}

          {tab === 'fertilizer' && (
            <motion.div key="fertilizer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">{language === 'kn' ? 'ಬೆಳೆ' : 'Crop'}</label>
                  <select className="form-input" value={fertForm.crop} onChange={e => setFertForm(f => ({ ...f, crop: e.target.value }))}>
                    {CROPS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{getTranslation(language, 'soilType')}</label>
                  <select className="form-input" value={fertForm.soil_type} onChange={e => setFertForm(f => ({ ...f, soil_type: e.target.value }))}>
                    {SOIL_TYPES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              </div>
              <NF label="Soil N" value={fertForm.N} onChange={v => setFertForm(f => ({ ...f, N: v }))} max={140} />
              <NF label="Soil P" value={fertForm.P} onChange={v => setFertForm(f => ({ ...f, P: v }))} max={145} />
              <NF label="Soil K" value={fertForm.K} onChange={v => setFertForm(f => ({ ...f, K: v }))} max={205} />
            </motion.div>
          )}

          {tab === 'yield' && (
            <motion.div key="yield" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">{language === 'kn' ? 'ಬೆಳೆ' : 'Crop'}</label>
                  <select className="form-input" value={yieldForm.crop} onChange={e => setYieldForm(f => ({ ...f, crop: e.target.value }))}>
                    {CROPS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{language === 'kn' ? 'ಹಂಗಾಮು' : 'Season'}</label>
                  <select className="form-input" value={yieldForm.season} onChange={e => setYieldForm(f => ({ ...f, season: e.target.value }))}>
                    {SEASONS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{language === 'kn' ? 'ಜಿಲ್ಲೆ' : 'District'}</label>
                  <input className="form-input" placeholder="Mysore" value={yieldForm.district} onChange={e => setYieldForm(f => ({ ...f, district: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">{language === 'kn' ? 'ಎಕ್ರೆ' : 'Area (acres)'}</label>
                  <input type="number" step="0.1" min="0.1" className="form-input" value={yieldForm.area} onChange={e => setYieldForm(f => ({ ...f, area: e.target.value }))} />
                </div>
              </div>
            </motion.div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
            {loading ? (
              <><span className="loading-spinner w-5 h-5 border-white mr-2" />{language === 'kn' ? 'ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತಿದೆ...' : 'Calculating...'}</>
            ) : (
              <><Lightbulb className="w-5 h-5 mr-2" />{language === 'kn' ? 'AI ಸಲಹೆ ಪಡೆಯಿರಿ' : 'Get AI Recommendation'}</>
            )}
          </button>
        </form>
      </div>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-primary-600" />
              </div>
              <h3 className="font-semibold text-gray-800">{language === 'kn' ? 'AI ಶಿಫಾರಸು' : 'AI Recommendation'}</h3>
              {result.mock && <span className="badge badge-warning text-xs ml-auto">{language === 'kn' ? 'ಪ್ರಾತ್ಯಕ್ಷಿಕೆ' : 'Demo'}</span>}
            </div>

            {/* Crop recommendation */}
            {tab === 'crop' && (
              <div className="space-y-3">
                <div className="bg-green-50 rounded-xl p-4 text-center">
                  <p className="text-4xl mb-2">🌾</p>
                  <p className="text-sm text-gray-600 mb-1">{language === 'kn' ? 'ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆ' : 'Recommended Crop'}</p>
                  <p className="text-2xl font-bold text-primary-700">{result.crop || result.recommendation}</p>
                  {result.confidence && <p className="text-sm text-gray-500 mt-1">{result.confidence}% {language === 'kn' ? 'ವಿಶ್ವಾಸ' : 'confidence'}</p>}
                </div>
                {result.reason && <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{result.reason}</p>}
                {result.alternatives?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">{language === 'kn' ? 'ಇತರ ಆಯ್ಕೆಗಳು:' : 'Alternatives:'}</p>
                    <div className="flex gap-2 flex-wrap">{result.alternatives.map((a, i) => <span key={i} className="badge badge-success">{a}</span>)}</div>
                  </div>
                )}
                {result.tips?.length > 0 && (
                   <div className="mt-3 bg-blue-50 p-3 rounded-lg border border-blue-100">
                     <p className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
                       <Lightbulb className="w-3 h-3" /> {language === 'kn' ? 'ಕೃಷಿ ಸಲಹೆಗಳು:' : 'Farming Tips:'}
                     </p>
                     <ul className="space-y-1">
                       {result.tips.map((t, i) => (
                         <li key={i} className="text-sm text-blue-700 flex items-start gap-2">
                           <span className="mt-1.5 w-1 h-1 rounded-full bg-blue-400 shrink-0"></span>
                           {t}
                         </li>
                       ))}
                     </ul>
                   </div>
                )}
                
                {/* AI Advice from Gemini */}
                {result.aiAdvice && (
                   <div className="mt-3 bg-purple-50 p-3 rounded-lg border border-purple-100">
                     <p className="text-sm font-semibold text-purple-800 mb-2 flex items-center gap-2">
                       <Lightbulb className="w-3 h-3" /> {language === 'kn' ? 'AI ಸಲಹೆ:' : 'Smart AI Advice:'}
                     </p>
                     <div className="text-sm text-purple-700 whitespace-pre-line">
                       {result.aiAdvice}
                     </div>
                   </div>
                )}
              </div>
            )}

            {/* Fertilizer */}
            {tab === 'fertilizer' && (
              <div className="space-y-3">
                <div className="bg-yellow-50 rounded-xl p-4 text-center">
                  <p className="text-4xl mb-2">🌿</p>
                  <p className="text-sm text-gray-600 mb-1">{language === 'kn' ? 'ಶಿಫಾರಸು ಮಾಡಿದ ಗೊಬ್ಬರ' : 'Recommended Fertilizer'}</p>
                  <p className="text-2xl font-bold text-earth-600">{result.fertilizer || result.recommendation}</p>
                  {result.quantity && <p className="text-sm text-gray-500 mt-1">{result.quantity} kg/ha</p>}
                </div>
                {result.tips?.map((t, i) => <p key={i} className="text-sm text-gray-700 flex items-start gap-2"><span className="text-primary-500">•</span>{t}</p>)}
              </div>
            )}

            {/* Yield */}
            {tab === 'yield' && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-blue-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500">{language === 'kn' ? 'ಕೆಜಿ/ಹೆಕ್ಟೇರ್' : 'kg/ha'}</p>
                    <p className="text-xl font-bold text-blue-700">{result.yield_per_ha || result.predicted_yield}</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500">{language === 'kn' ? 'ಒಟ್ಟು ಕೆಜಿ' : 'Total kg'}</p>
                    <p className="text-xl font-bold text-green-700">{result.total_kg || '--'}</p>
                  </div>
                  <div className="bg-primary-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500">{language === 'kn' ? 'ಅಂದಾಜು ಆದಾಯ' : 'Est. Income'}</p>
                    <p className="text-lg font-bold text-primary-700">{result.estimated_income ? formatCurrency(result.estimated_income) : '--'}</p>
                  </div>
                </div>
                {result.tips?.map((t, i) => <p key={i} className="text-sm text-gray-700 flex items-start gap-2"><span className="text-primary-500">•</span>{t}</p>)}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Recommendations;
