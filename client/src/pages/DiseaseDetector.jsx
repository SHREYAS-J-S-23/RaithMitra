import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Camera, X, Activity, AlertTriangle, CheckCircle, Leaf } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useAuthStore } from '../store/authStore';
import { getTranslation, showToast } from '../utils/helpers';
import api from '../api/axiosInstance';

const severityConfig = {
  low:      { color: 'text-green-600', bg: 'bg-green-100', label: 'Low / ಕಡಿಮೆ' },
  medium:   { color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Medium / ಮಧ್ಯಮ' },
  high:     { color: 'text-orange-600', bg: 'bg-orange-100', label: 'High / ಹೆಚ್ಚು' },
  critical: { color: 'text-red-600', bg: 'bg-red-100', label: 'Critical / ತೀವ್ರ' },
};

const DiseaseDetector = () => {
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  // Gemini Analysis State
  const [analysis,        setAnalysis]        = useState("")
  const [structuredAnalysis, setStructuredAnalysis] = useState(null)
  const [lossProjection, setLossProjection] = useState([])
  const [loadingAnalysis, setLoadingAnalysis] = useState(false)
  const [isSpeaking,      setIsSpeaking]      = useState(false)
  const [cameraActive, setCameraActive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const { language } = useAuthStore();

  // Call this after disease detection succeeds
  const fetchGeminiAnalysis = async (disease, confidence, severity) => {
    setLoadingAnalysis(true)
    try {
      const res = await api.post("/ai/disease-analysis", {
        disease, confidence, severity,
        crop_name: "crop"
      })
      setAnalysis(res.data.data.analysis)
      setStructuredAnalysis(res.data.data.structured || null)
      setLossProjection(Array.isArray(res.data.data.loss_projection) ? res.data.data.loss_projection : [])
    } catch (err) {
      console.error(err)
      setStructuredAnalysis(null)
      setLossProjection([])
    } finally {
      setLoadingAnalysis(false)
    }
  }

  // Speaker function
  const speakAnalysis = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }
    const utterance  = new SpeechSynthesisUtterance(analysis)
    utterance.lang   = "kn-IN"
    utterance.rate   = 0.85
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend   = () => setIsSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }

  const handleFile = (file) => {
    if (!file?.type.startsWith('image/')) { showToast('Please select an image file', 'error'); return; }
    setImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    stopCamera();
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraActive(true);
      setPreviewUrl(null);
      setImage(null);
    } catch { showToast('Cannot access camera. Please grant permission.', 'error'); }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  const captureFromCamera = () => {
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
    canvas.toBlob((blob) => {
      const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
      setImage(file);
      setPreviewUrl(URL.createObjectURL(blob));
      stopCamera();
    }, 'image/jpeg', 0.92);
  };

  const detectDisease = async () => {
    if (!image) { showToast(language === 'kn' ? 'ದಯವಿಟ್ಟು ಚಿತ್ರ ಆಯ್ಕೆ ಮಾಡಿ' : 'Please select an image first', 'error'); return; }
    setLoading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append('image', image);
      const response = await api.post('/ai/disease', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      const data = response.data.data || response.data;
      setResult(data);
      // Trigger analysis
      fetchGeminiAnalysis(data.disease || data.predictedDisease, data.confidence, data.severity);
    } catch (err) {
      showToast(err?.response?.data?.message || (language === 'kn' ? 'ರೋಗ ಪತ್ತೆ ವಿಫಲವಾಯಿತು' : 'Disease detection failed. Try again.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setImage(null);
    setPreviewUrl(null);
    setResult(null);
    setAnalysis("");
    setStructuredAnalysis(null);
    setLossProjection([]);
    stopCamera();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const sev = result ? severityConfig[result.severity?.toLowerCase()] || severityConfig.medium : null;

  return (
    <div className="space-y-5 pb-mobile">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{getTranslation(language, 'diseaseDetector')}</h1>
        <p className="text-sm text-gray-500 mt-1">{language === 'kn' ? 'ಎಲೆಯ ಚಿತ್ರ ಅಪ್ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಕ್ಯಾಮೆರಾ ಬಳಸಿ' : 'Upload a leaf photo or use your camera for instant diagnosis'}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Upload Area */}
        <div className="space-y-4">
          {!previewUrl && !cameraActive && (
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${isDragging ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'}`}
            >
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files[0])} />
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Leaf className="w-8 h-8 text-primary-600" />
              </div>
              <p className="font-semibold text-gray-800 mb-1">{language === 'kn' ? 'ಎಲೆ ಚಿತ್ರ ಅಪ್ಲೋಡ್ ಮಾಡಿ' : 'Upload Leaf Image'}</p>
              <p className="text-sm text-gray-500 mb-4">{language === 'kn' ? 'ಇಲ್ಲಿ ಎಳೆಯಿರಿ ಅಥವಾ' : 'Drag & drop or click to browse'}</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => fileInputRef.current?.click()} className="btn btn-primary">
                  <Upload className="w-4 h-4 mr-2" /> {getTranslation(language, 'uploadImage')}
                </button>
                <button onClick={startCamera} className="btn btn-outline">
                  <Camera className="w-4 h-4 mr-2" /> {language === 'kn' ? 'ಕ್ಯಾಮೆರಾ' : 'Camera'}
                </button>
              </div>
            </div>
          )}

          {/* Camera */}
          {cameraActive && (
            <div className="relative rounded-2xl overflow-hidden bg-black">
              <video ref={videoRef} autoPlay playsInline className="w-full aspect-video object-cover" />
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
                <button onClick={captureFromCamera} className="bg-white text-gray-900 px-5 py-2.5 rounded-full font-medium shadow-float flex items-center gap-2">
                  <Camera className="w-4 h-4" /> {language === 'kn' ? 'ತೆಗೆಯಿರಿ' : 'Capture'}
                </button>
                <button onClick={stopCamera} className="bg-red-600 text-white px-4 py-2.5 rounded-full shadow-float">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Preview */}
          {previewUrl && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden">
                <img src={previewUrl} alt="Leaf preview" className="w-full object-cover max-h-72" />
                <button onClick={clear} className="absolute top-3 right-3 bg-white/90 rounded-full p-1.5 shadow"><X className="w-4 h-4 text-gray-600" /></button>
              </div>
              <div className="flex gap-3">
                <button onClick={detectDisease} disabled={loading} className="btn btn-primary flex-1 btn-lg">
                  {loading ? (
                    <><span className="loading-spinner w-5 h-5 border-white mr-2" />{language === 'kn' ? 'ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...' : 'Analyzing...'}</>
                  ) : (
                    <><Activity className="w-5 h-5 mr-2" />{language === 'kn' ? 'ರೋಗ ಪತ್ತೆ' : 'Detect Disease'}</>
                  )}
                </button>
                <button onClick={clear} className="btn btn-outline"><X className="w-4 h-4" /></button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Results */}
        <div>
          {!result && !loading && (
            <div className="card h-full flex flex-col items-center justify-center text-center py-12 text-gray-400">
              <Activity className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-medium">{language === 'kn' ? 'ಫಲಿತಾಂಶ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ' : 'Results will appear here'}</p>
              <p className="text-sm mt-1">{language === 'kn' ? 'ಮೊದಲು ಚಿತ್ರ ಅಪ್ಲೋಡ್ ಮಾಡಿ' : 'Upload a leaf image to start'}</p>
            </div>
          )}

          {loading && (
            <div className="card h-full flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <Leaf className="w-8 h-8 text-primary-600" />
              </div>
              <p className="font-semibold text-gray-700 mb-1">{language === 'kn' ? 'AI ವಿಶ್ಲೇಷಿಸುತ್ತಿದೆ...' : 'AI Analyzing...'}</p>
              <p className="text-sm text-gray-500">{language === 'kn' ? 'ದಯವಿಟ್ಟು ನಿರೀಕ್ಷಿಸಿ' : 'Please wait a moment'}</p>
            </div>
          )}

          {result && (
            <AnimatePresence>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card space-y-4">
                {/* Mock banner removed */}

                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{result.disease || result.predictedDisease}</h3>
                    {result.scientificName && <p className="text-sm text-gray-500 italic">{result.scientificName}</p>}
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary-600">{result.confidence?.toFixed?.(1) ?? result.confidence}%</div>
                    <div className="text-xs text-gray-500">{language === 'kn' ? 'ವಿಶ್ವಾಸ' : 'Confidence'}</div>
                  </div>
                </div>

                {/* Confidence Bar */}
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${result.confidence}%`, background: result.confidence > 75 ? '#16a34a' : '#f59e0b' }} />
                </div>

                {/* Severity */}
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg ${sev?.bg}`}>
                  <AlertTriangle className={`w-4 h-4 ${sev?.color}`} />
                  <span className={`text-sm font-medium ${sev?.color}`}>
                    {language === 'kn' ? 'ತೀವ್ರತೆ:' : 'Severity:'} {sev?.label || result.severity}
                  </span>
                </div>

                {/* Treatment */}
                {result.treatment && (
                  <div>
                    <h4 className="font-semibold text-gray-800 flex items-center gap-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-green-600" /> {getTranslation(language, 'treatment')}
                    </h4>
                    <div className="bg-green-50 rounded-xl p-4">
                      <p className="text-sm text-gray-700 whitespace-pre-line">{result.treatment}</p>
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                {result.recommendations?.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">{language === 'kn' ? 'ಶಿಫಾರಸುಗಳು' : 'Recommendations'}</h4>
                    <ul className="space-y-1.5">
                      {result.recommendations.map((r, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <span className="text-primary-500 mt-0.5">•</span> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Gemini Analysis Section */}
                {analysis && (
                  <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-green-800 text-base">🤖 Gemini ವಿಶ್ಲೇಷಣೆ</h3>
                      <button
                        onClick={speakAnalysis}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold transition-all ${isSpeaking ? "bg-red-100 text-red-600 border border-red-300" : "bg-green-100 text-green-700 border border-green-300 hover:bg-green-200"}`}
                      >
                        {isSpeaking ? "⏹ ನಿಲ್ಲಿಸಿ" : "🔊 ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ"}
                      </button>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                      {analysis}
                    </p>

                    {structuredAnalysis && (
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="bg-white rounded-lg p-3 border border-green-100">
                          <p className="text-xs text-gray-500 mb-1">ಮೂಲ ಕಾರಣ</p>
                          <p className="text-sm text-gray-700">{structuredAnalysis.root_cause}</p>
                        </div>
                        <div className="bg-white rounded-lg p-3 border border-green-100">
                          <p className="text-xs text-gray-500 mb-1">ಅಪಾಯದ ಮಟ್ಟ</p>
                          <p className="text-sm font-semibold text-gray-800 uppercase">{structuredAnalysis.risk_level}</p>
                        </div>
                        <div className="bg-white rounded-lg p-3 border border-green-100 md:col-span-2">
                          <p className="text-xs text-gray-500 mb-2">ಕ್ರಮಗಳು</p>
                          <ul className="space-y-1.5">
                            {(structuredAnalysis.action_plan || []).map((x, idx) => (
                              <li key={idx} className="text-sm text-gray-700">• {x}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {lossProjection.length > 0 && (
                      <div className="mt-5 bg-white rounded-xl p-4 border border-green-100">
                        <h4 className="text-sm font-bold text-gray-800 mb-3">ನಿರ್ಲಕ್ಷಿಸಿದರೆ ಅಂದಾಜು ನಷ್ಟ (3 ತಿಂಗಳು)</h4>
                        <div className="h-56">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={lossProjection}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                              <XAxis dataKey="month" />
                              <YAxis yAxisId="left" tickFormatter={(v) => `${v}%`} />
                              <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                              <Tooltip
                                formatter={(value, name) => {
                                  if (name === 'money_loss_inr_per_acre') return [`₹${Number(value).toLocaleString('en-IN')}`, 'ಹಣ ನಷ್ಟ/ಏಕರ್'];
                                  if (name === 'yield_loss_kg_per_acre') return [`${value} kg`, 'ಇಳುವರಿ ನಷ್ಟ/ಏಕರ್'];
                                  return [`${value}%`, 'ನಷ್ಟ %'];
                                }}
                              />
                              <Legend />
                              <Line yAxisId="left" type="monotone" dataKey="loss_percent" stroke="#ef4444" strokeWidth={2} name="loss_percent" />
                              <Line yAxisId="right" type="monotone" dataKey="money_loss_inr_per_acre" stroke="#f59e0b" strokeWidth={2} name="money_loss_inr_per_acre" />
                              <Line yAxisId="right" type="monotone" dataKey="yield_loss_kg_per_acre" stroke="#3b82f6" strokeWidth={2} name="yield_loss_kg_per_acre" />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {loadingAnalysis && (
                  <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4 text-center text-sm text-green-700">
                    ⏳ Gemini ವಿಶ್ಲೇಷಣೆ ತಯಾರಾಗುತ್ತಿದೆ...
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiseaseDetector;
