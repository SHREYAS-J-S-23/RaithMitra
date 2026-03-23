import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Phone, Lock, Sprout, ChevronRight, AlertCircle, Loader2, Activity, Wallet, CloudRain } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getTranslation, languages } from '../utils/language';
import { showToast } from '../utils/helpers';

const Register = () => {
  const [form, setForm] = useState({
    name: '', phone: '', password: '', confirmPassword: '',
    preferredLanguage: 'kannada'
  });

  const { register, loading, error, language, setLanguage } = useAuthStore();
  const navigate = useNavigate();

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      showToast(language === 'kn' ? 'ಗುಪ್ತಪದಗಳು ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತಿಲ್ಲ' : 'Passwords do not match', 'error');
      return;
    }
    try {
      await register({
        name: form.name, 
        phone: form.phone, 
        password: form.password,
        preferredLanguage: form.preferredLanguage,
      });
      navigate('/');
    } catch {}
  };

  const formValid = form.name && form.phone && form.password && form.confirmPassword;

  const features = [
    { icon: Activity, title: 'AI Diagnostics', sub: 'Instant scanning' },
    { icon: Wallet, title: 'Smart Tracker', sub: 'Financial tools' },
    { icon: CloudRain, title: 'Weather Node', sub: 'Micro-climate' },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-emerald-950 relative">
      
      {/* Cinematic Motion Wallpaper */}
      <motion.img 
        src="https://images.unsplash.com/photo-1592982537447-6f23f5b28d3a?q=80&w=2070&auto=format&fit=crop" 
        alt="Agri Tech"
        animate={{ scale: [1, 1.15, 1], x: [0, -40, 0], y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 45, ease: "linear" }}
        className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-teal-900/60 to-transparent"></div>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[3px]"></div>

      {/* Floating Glass Modal */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, filter: "blur(20px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className="relative z-10 w-full max-w-5xl bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] shadow-[0_30px_80px_-15px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col md:flex-row"
      >
        
        {/* Left Side: Branding Board */}
        <div className="w-full md:w-[40%] p-8 lg:p-12 flex flex-col justify-between bg-gradient-to-br from-emerald-600/40 to-teal-900/40 border-r border-white/10 relative overflow-hidden">
          <div className="absolute -top-32 -left-32 w-64 h-64 bg-teal-400 rounded-full mix-blend-overlay filter blur-3xl opacity-50 animate-pulse"></div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-[18px] flex items-center justify-center shadow-lg shadow-amber-500/30 mb-6 border border-amber-300/50">
              <Sprout className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl lg:text-5xl font-black text-white mb-2 drop-shadow-lg tracking-tight">ರೈತಮಿತ್ರ</h1>
            <p className="text-emerald-200 font-black tracking-widest uppercase text-xs mb-6 drop-shadow-md">RayTamitra &bull; Farmer's AI</p>
            <p className="text-white/90 text-sm xl:text-base leading-relaxed font-medium">
              Join thousands of Indian farmers using autonomous AI to map crops, secure micro-loans, and optimize harvest revenues.
            </p>
          </div>
          
          <div className="mt-8 space-y-3 relative z-10 hidden md:block">
            {features.map((item, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 shadow-inner flex items-center gap-4">
                <div className="p-2.5 bg-emerald-500/20 rounded-xl"><item.icon className="w-5 h-5 text-emerald-200" /></div>
                <div>
                  <p className="font-bold text-white text-xs">{item.title}</p>
                  <p className="text-emerald-200/70 text-[10px] font-semibold uppercase tracking-wider">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="w-full md:w-[60%] p-8 lg:p-14 bg-white/95 relative">
          
          <div className="md:hidden flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-[12px] flex items-center justify-center shadow-md">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-black text-emerald-900 tracking-tight">ರೈತಮಿತ್ರ</h1>
          </div>

          <h2 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">
            {getTranslation(language, 'register')}
          </h2>
          <p className="text-slate-500 text-sm font-medium mb-6">
            {language === 'kn' ? 'ಹೊಸ ಖಾತೆಯನ್ನು ರಚಿಸಿ' : 'Create a new agriculture profile'}
          </p>

          <div className="flex gap-2 mb-6 bg-slate-100/50 p-1.5 rounded-2xl border border-slate-200">
            {languages.map(l => (
              <button key={l.code} onClick={() => { setLanguage(l.code); update('preferredLanguage', l.code === 'kn' ? 'kannada' : 'english'); }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${language === l.code ? 'bg-white text-emerald-700 shadow-sm border border-emerald-100' : 'text-slate-500 hover:text-emerald-600'}`}>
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

          <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{getTranslation(language, 'farmerName')}</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  <input className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" required placeholder={language === 'kn' ? 'ಉದಾ: ರಾಮು ನಾಯ್ಕ' : 'e.g., Ramu Nayak'} value={form.name} onChange={e => update('name', e.target.value)} />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{getTranslation(language, 'phoneNumber')}</label>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  <input type="tel" className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" required placeholder="9876543210" value={form.phone} onChange={e => update('phone', e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{getTranslation(language, 'password')}</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    <input type="password" className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" required placeholder="Min 6 chars" value={form.password} onChange={e => update('password', e.target.value)} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{getTranslation(language, 'confirmPassword')}</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    <input type="password" className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" required placeholder="Confirm" value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={loading || !formValid} className="w-full mt-2 bg-gradient-to-br from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-emerald-500/30 flex items-center justify-center transition-all disabled:opacity-50 disabled:shadow-none active:scale-[0.98]">
                 {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (language === 'kn' ? 'ನೊಂದಾಯಿಸಿ' : 'Register')} <ChevronRight className="w-5 h-5 ml-2" />
              </button>
          </form>

          <p className="text-center mt-6 text-slate-500 font-medium text-sm">
            {language === 'kn' ? 'ಖಾತೆ ಇದೆಯೇ? ' : 'Already have an account? '}
            <Link to="/login" className="text-emerald-600 font-black hover:text-emerald-700 underline decoration-emerald-200 underline-offset-4">{getTranslation(language, 'login')}</Link>
          </p>
        </div>

      </motion.div>
    </div>
  );
};

export default Register;
