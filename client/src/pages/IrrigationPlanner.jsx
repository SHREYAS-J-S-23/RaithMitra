import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Thermometer, Cloud, MapPin, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getTranslation, showToast } from '../utils/helpers';
import api from '../api/axiosInstance';

const CROPS = ['Rice', 'Wheat', 'Cotton', 'Maize', 'Tomato', 'Onion', 'Sugarcane', 'Groundnut', 'Tur'];
const STAGES = ['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Maturity'];

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const IrrigationPlanner = () => {
  const [coords, setCoords] = useState({ lat: null, lon: null });
  const [crop, setCrop] = useState('Rice');
  const [stage, setStage] = useState('Vegetative');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const { language, user } = useAuthStore();

  useEffect(() => {
    // Use farmer's profile coords if available
    if (user?.lat && user?.lon) {
      setCoords({ lat: user.lat, lon: user.lon });
    }
  }, [user]);

  const detectLocation = () => {
    if (!navigator.geolocation) { showToast('Location not supported', 'error'); return; }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude.toFixed(4), lon: pos.coords.longitude.toFixed(4) });
        setLocLoading(false);
        showToast(language === 'kn' ? 'ಸ್ಥಳ ಪತ್ತೆಯಾಯಿತು' : 'Location detected!', 'success');
      },
      () => { setLocLoading(false); showToast('Could not get location', 'error'); }
    );
  };

  const getRecommendation = async () => {
    if (!coords.lat || !coords.lon) {
      showToast(language === 'kn' ? 'ದಯವಿಟ್ಟು ಸ್ಥಳ ಆಯ್ಕೆ ಮಾಡಿ' : 'Please detect your location first', 'warning');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/ai/irrigation', { latitude: coords.lat, longitude: coords.lon, crop, growth_stage: stage });
      setResult(res.data.data || res.data);
    } catch {
      showToast(language === 'kn' ? 'ಮಾಹಿತಿ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ' : 'Failed to get recommendation', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 pb-mobile">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{getTranslation(language, 'irrigation')}</h1>
        <p className="text-sm text-gray-500 mt-1">{language === 'kn' ? 'Open-Meteo ಹವಾಮಾನ ಡೇಟಾ ಆಧಾರಿತ 7 ದಿನದ ನೀರಾವರಿ ಯೋಜನೆ' : 'Open-Meteo weather-based 7-day irrigation planning'}</p>
      </div>

      {/* Input Card */}
      <div className="card space-y-4">
        <h3 className="font-semibold text-gray-800">{language === 'kn' ? 'ನಿಮ್ಮ ವಿವರ' : 'Your Details'}</h3>

        {/* Location */}
        <div className="flex items-center gap-3">
          <button onClick={detectLocation} disabled={locLoading} className="btn btn-outline flex-1">
            <MapPin className="w-4 h-4 mr-2" />
            {locLoading ? (language === 'kn' ? 'ಪತ್ತೆ ಮಾಡಲಾಗುತ್ತಿದೆ...' : 'Detecting...') : getTranslation(language, 'detectLocation')}
          </button>
          {coords.lat && (
            <div className="text-xs text-primary-600 font-medium bg-primary-50 rounded-lg px-3 py-2">
              📍 {Number(coords.lat).toFixed(3)}, {Number(coords.lon).toFixed(3)}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="form-group">
            <label className="form-label">{language === 'kn' ? 'ಬೆಳೆ' : 'Crop'}</label>
            <select className="form-input" value={crop} onChange={e => setCrop(e.target.value)}>
              {CROPS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">{language === 'kn' ? 'ಬೆಳೆ ಹಂತ' : 'Growth Stage'}</label>
            <select className="form-input" value={stage} onChange={e => setStage(e.target.value)}>
              {STAGES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <button onClick={getRecommendation} disabled={loading || !coords.lat} className="btn btn-primary btn-lg w-full">
          {loading ? (
            <><span className="loading-spinner w-5 h-5 border-white mr-2" />{language === 'kn' ? 'ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತಿದೆ...' : 'Calculating...'}</>
          ) : (
            <><Droplets className="w-5 h-5 mr-2" />{language === 'kn' ? 'ನೀರಾವರಿ ಸಲಹೆ ಪಡೆಯಿರಿ' : 'Get Irrigation Plan'}</>
          )}
        </button>
      </div>

      {/* Results */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Weather Summary */}
          {result.weather && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-3">{language === 'kn' ? 'ಇಂದಿನ ಹವಾಮಾನ' : "Today's Weather"}</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center bg-orange-50 rounded-xl p-3">
                  <Thermometer className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                  <p className="text-lg font-bold text-orange-600">{result.weather.temperature || '--'}°C</p>
                  <p className="text-xs text-gray-500">{language === 'kn' ? 'ತಾಪಮಾನ' : 'Temperature'}</p>
                </div>
                <div className="text-center bg-blue-50 rounded-xl p-3">
                  <Droplets className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                  <p className="text-lg font-bold text-blue-600">{result.weather.humidity || '--'}%</p>
                  <p className="text-xs text-gray-500">{language === 'kn' ? 'ತೇವಾಂಶ' : 'Humidity'}</p>
                </div>
                <div className="text-center bg-cyan-50 rounded-xl p-3">
                  <Cloud className="w-5 h-5 text-cyan-500 mx-auto mb-1" />
                  <p className="text-lg font-bold text-cyan-600">{result.weather.rainfall || '0'} mm</p>
                  <p className="text-xs text-gray-500">{language === 'kn' ? 'ಮಳೆ' : 'Rainfall'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Today's Decision */}
          <div className={`card ${result.water_today ? 'border-blue-300 bg-blue-50' : 'border-green-300 bg-green-50'}`}>
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${result.water_today ? 'bg-blue-100' : 'bg-green-100'}`}>
                {result.water_today ? <Droplets className="w-8 h-8 text-blue-600" /> : <CheckCircle className="w-8 h-8 text-green-600" />}
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-0.5">{language === 'kn' ? 'ಇಂದು ನೀರು ಹಾಕಬೇಕಾ?' : 'Water Today?'}</p>
                <p className={`text-2xl font-bold ${result.water_today ? 'text-blue-700' : 'text-green-700'}`}>
                  {result.water_today ? (language === 'kn' ? '✅ ಹೌದು' : '✅ YES') : (language === 'kn' ? '❌ ಬೇಡ' : '❌ NO')}
                </p>
                {result.water_today && (
                  <div className="flex gap-4 mt-1 text-sm">
                    <span className="text-blue-600 font-medium">💧 {result.liters || '--'} L</span>
                    <span className="text-gray-600">⏱ {result.duration_minutes || '--'} min</span>
                  </div>
                )}
              </div>
            </div>
            {result.reason && <p className="text-sm text-gray-600 mt-3 bg-white/60 rounded-lg px-3 py-2">{result.reason}</p>}
          </div>

          {/* 7-Day Schedule */}
          {result.weekly_plan?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-3">{language === 'kn' ? '7 ದಿನದ ನೀರಾವರಿ ಯೋಜನೆ (ಹವಾಮಾನ ಆಧಾರಿತ)' : '7-Day Irrigation Plan (Weather-based)'}</h3>
              <div className="grid grid-cols-7 gap-1 mb-4">
                {result.weekly_plan.map((day, i) => (
                  <div key={i} className={`rounded-xl p-2 text-center ${day.irrigate ? 'bg-blue-100' : 'bg-gray-100'}`}>
                    <p className="text-[10px] text-gray-500 mb-1">{dayNames[i % 7]}</p>
                    <div className={`w-6 h-6 rounded-full mx-auto flex items-center justify-center ${day.irrigate ? 'bg-blue-500' : 'bg-gray-300'}`}>
                      <Droplets className="w-3 h-3 text-white" />
                    </div>
                    <p className="text-[10px] text-gray-600 mt-1">{day.liters ? `${day.liters}L` : '—'}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                {result.weekly_plan.map((day, i) => (
                  <div key={`detail-${i}`} className={`rounded-xl p-3 border ${day.irrigate ? 'bg-blue-50 border-blue-200' : 'bg-teal-50 border-teal-200'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-800">
                        {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}
                      </p>
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${day.irrigate ? 'bg-blue-100 text-blue-700' : 'bg-teal-100 text-teal-700'}`}>
                        {day.irrigate ? (language === 'kn' ? 'ನೀರು ಹಾಕಿ' : 'Irrigate') : (language === 'kn' ? 'ಬೇಡ' : 'Skip')}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{day.reason}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      🌧 {day.rainfall ?? 0} mm • 🌡 {day.temperature ?? '--'}°C • 💧 {day.soil_moisture ?? '--'}
                      {day.irrigate ? ` • ${day.liters || 0}L • ${day.duration_minutes || 0} min` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default IrrigationPlanner;
