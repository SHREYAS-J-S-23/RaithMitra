import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Phone, Lock, ArrowRight, Sprout, AlertCircle, TrendingUp, Activity, DollarSign, Droplets, Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getTranslation, languages } from '../utils/language';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const { login, loading, error, language, setLanguage } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(phone, password);
      navigate('/');
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const features = [
    { icon: Sprout, title: 'Crop Planning', sub: 'AI insights' },
    { icon: Activity, title: 'Disease Check', sub: 'Instant scans' },
    { icon: TrendingUp, title: 'Live Prices', sub: 'Real-time mandi' },
    { icon: Droplets, title: 'Irrigation', sub: 'Smart weather' },
  ]

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-emerald-950">
      
      {/* ── Cinematic Motion Wallpaper ── */}
      <motion.img 
        src="https://images.unsplash.com/photo-1586771107445-d3ca888129ff?q=80&w=2072&auto=format&fit=crop" 
        alt="Farm Background"
        animate={{ scale: [1, 1.1, 1], x: [0, -30, 0] }}
        transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
        className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-transparent to-transparent opacity-80"></div>
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]"></div>

      {/* ── Floating Glass Modal ── */}
      <motion.div 
        initial={{ opacity: 0, y: 40, filter: "blur(20px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className="relative z-10 w-full max-w-5xl bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] shadow-[0_30px_80px_-15px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col md:flex-row"
      >
        
        {/* Left Side: Branding Board */}
        <div className="w-full md:w-[45%] p-8 lg:p-12 flex flex-col justify-between bg-gradient-to-br from-emerald-600/40 to-teal-900/40 border-r border-white/10 relative overflow-hidden">
          <div className="absolute -top-32 -left-32 w-64 h-64 bg-emerald-400 rounded-full mix-blend-overlay filter blur-3xl opacity-50 animate-pulse"></div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-[18px] flex items-center justify-center shadow-lg shadow-amber-500/30 mb-6 border border-amber-300/50">
              <Sprout className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl lg:text-5xl font-black text-white mb-2 drop-shadow-lg tracking-tight">ರೈತಮಿತ್ರ</h1>
            <p className="text-emerald-200 font-black tracking-widest uppercase text-xs mb-6 drop-shadow-md">RayTamitra &bull; Farmer's AI</p>
            <p className="text-white/90 text-sm lg:text-base leading-relaxed font-medium">
              Join the next generation of Indian agriculture. Powerful AI analytics, precision weather routing, and smart disease detection packed into one toolkit.
            </p>
          </div>
          
          <div className="mt-10 grid grid-cols-2 gap-3 relative z-10">
            {features.map((item, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 shadow-inner flex flex-col items-start">
                <div className="p-2 bg-emerald-500/20 rounded-lg mb-2"><item.icon className="w-4 h-4 text-emerald-200" /></div>
                <p className="font-bold text-white text-xs">{item.title}</p>
                <p className="text-emerald-200/70 text-[10px] font-semibold uppercase tracking-wider">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="w-full md:w-[55%] p-8 lg:p-14 bg-white/95 relative">
          
          {/* Mobile logo overlay */}
          <div className="md:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-[12px] flex items-center justify-center shadow-md">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-emerald-900 tracking-tight">ರೈತಮಿತ್ರ</h1>
              <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">RayTamitra</p>
            </div>
          </div>

          <h2 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">
            {getTranslation(language, 'login')}
          </h2>
          <p className="text-slate-500 text-sm font-medium mb-8">
            {language === 'kn' ? 'ನಿಮ್ಮ ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಖಾತೆಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ' : 'Sign in to your smart agriculture profile.'}
          </p>

          {/* Compact Language Toggle */}
          <div className="flex gap-2 mb-8 bg-slate-100/50 p-1.5 rounded-2xl border border-slate-200">
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => setLanguage(l.code)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                  language === l.code
                    ? 'bg-white text-emerald-700 shadow-sm border border-emerald-100'
                    : 'text-slate-500 hover:text-emerald-600'
                }`}
              >
                {l.code === 'kn' ? 'ಕನ್ನಡ (Kannada)' : 'English'}
              </button>
            ))}
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-2xl flex items-center gap-3 mb-6 shadow-inner">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
              <span className="text-sm font-bold">{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
                {getTranslation(language, 'phoneNumber')}
              </label>
              <div className="relative group">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type="tel"
                  inputMode="numeric"
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
                {getTranslation(language, 'password')}
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type={showPass ? 'text' : 'password'}
                  className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !phone || !password}
              className="w-full mt-4 bg-gradient-to-br from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-emerald-500/30 flex items-center justify-center transition-all disabled:opacity-50 disabled:shadow-none active:scale-[0.98]"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  {getTranslation(language, 'login')}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </button>
          </form>

          <p className="text-center mt-8 text-slate-500 font-medium text-sm">
            {language === 'kn' ? 'ಖಾತೆ ಇಲ್ಲವೇ? ' : "Don't have an account? "}
            <Link to="/register" className="text-emerald-600 font-black hover:text-emerald-700 underline decoration-emerald-200 underline-offset-4">
              {getTranslation(language, 'register')}
            </Link>
          </p>
        </div>

      </motion.div>
    </div>
  );
};

export default Login;
