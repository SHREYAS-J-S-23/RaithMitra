import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Sprout, Activity, TrendingUp, Droplets, Lightbulb, LogOut, User, Menu, X, Leaf, Store } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getTranslation, languages } from '../utils/language';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationCenter from './NotificationCenter';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, language, setLanguage, user } = useAuthStore();

  const navItems = [
    { path: '/', icon: Home, label: getTranslation(language, 'dashboard'), labelKn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್' },
    { path: '/marketplace', icon: Store, label: 'Marketplace', labelKn: 'ಮಾರುಕಟ್ಟೆ' },
    { path: '/crops', icon: Sprout, label: 'Crops', labelKn: 'ಬೆಳೆ' },
    { path: '/disease', icon: Activity, label: 'Disease', labelKn: 'ರೋಗ' },
    { path: '/recommendations?tab=crop', icon: Lightbulb, label: 'Crop Advice', labelKn: 'ಬೆಳೆ ಸಲಹೆ' },
    { path: '/recommendations?tab=yield', icon: TrendingUp, label: 'Yield Predict', labelKn: 'ಇಳುವರಿ ಊಹೆ' },
    { path: '/irrigation', icon: Droplets, label: 'Irrigation', labelKn: 'ನೀರಾವರಿ' },
  ];

  const handleLogout = () => { logout(); navigate('/login'); };
  const isActive = (path) => {
    const [itemPath, itemQuery] = path.split('?');
    if (location.pathname !== itemPath) return false;
    if (!itemQuery) return true;
    return location.search.replace(/^\?/, '') === itemQuery;
  };
  const getLabel = (item) => language === 'kn' ? item.labelKn : item.label;

  return (
    <>
      {/* ── Desktop Navbar ── */}
      <nav className="sticky top-0 z-50 bg-transparent pt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 rounded-2xl border border-[#e7ebef] bg-white px-4 shadow-[0_2px_10px_rgba(2,6,23,0.04)]">
            
            {/* Logo Section */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-[#ebf9f0] rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <Leaf className="w-6 h-6 text-[#1fa44b]" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-[#20293a] tracking-tight leading-none">
                  ರೈತಮಿತ್ರ
                </h1>
                <p className="text-[10px] font-medium text-[#35ab5f] uppercase tracking-wider leading-none">
                  RayTamitra
                </p>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2
                    ${isActive(item.path) 
                      ? 'bg-[#f4faf6] text-[#188f3d] shadow-sm' 
                      : 'text-[#5d6679] hover:bg-[#f4f7fa] hover:text-[#20293a]'
                    }`}
                >
                  <item.icon className={`w-4 h-4 ${isActive(item.path) ? 'text-[#188f3d]' : ''}`} />
                  {getLabel(item)}
                  {isActive(item.path) && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#27b04b] rounded-full mx-2"
                    />
                  )}
                </Link>
              ))}
            </div>

            {/* Right Section: Language & User */}
            <div className="flex items-center gap-3">
              {/* Language Toggle */}
              <div className="hidden sm:flex bg-[#f5f7fb] p-1 rounded-full border border-[#e7ebef]">
                {languages.map(l => (
                  <button 
                    key={l.code} 
                    onClick={() => setLanguage(l.code)}
                    className={`px-3 py-1 text-xs font-bold rounded-full transition-all ${
                      language === l.code 
                        ? 'bg-white text-[#1b8f40] shadow-sm' 
                        : 'text-[#667085] hover:text-[#20293a]'
                    }`}
                  >
                    {l.code === 'kn' ? 'ಕ' : 'En'}
                  </button>
                ))}
              </div>

              {/* User Profile */}
              <div className="hidden md:flex items-center gap-3 pl-3 border-l border-[#e7ebef]">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-bold text-[#1d2535] max-w-[100px] truncate">{user?.name || 'Farmer'}</span>
                </div>
                <div className="bg-[#29af4f] p-2 rounded-full">
                  <User className="w-5 h-5 text-white" />
                </div>
              </div>

              {/* Notification Center */}
              <NotificationCenter />

              {/* Logout Button */}
              <button 
                onClick={handleLogout} 
                className="hidden md:flex p-2 text-[#8c95a6] hover:text-[#ef4444] transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>

              {/* Mobile Menu Toggle */}
              <button 
                onClick={() => setMobileOpen(!mobileOpen)} 
                className="lg:hidden p-2 text-[#4b5565] hover:bg-[#f4f7fa] rounded-lg"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Mobile Menu Overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-b border-[#e7ebef] overflow-hidden sticky top-20 z-40 shadow-sm"
          >
            <div className="px-4 py-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                    isActive(item.path)
                      ? 'bg-[#edf8f1] text-[#1b8f40]'
                      : 'text-[#4b5565] hover:bg-[#f4f7fa]'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {getLabel(item)}
                </Link>
              ))}
              <div className="border-t border-[#e7ebef] pt-4 mt-4 flex justify-between items-center">
                <div className="flex gap-2">
                  {languages.map(l => (
                    <button 
                      key={l.code} 
                      onClick={() => setLanguage(l.code)}
                      className={`px-4 py-2 text-sm font-bold rounded-lg ${
                        language === l.code ? 'bg-[#edf8f1] text-[#1b8f40]' : 'bg-[#f4f7fa] text-[#4b5565]'
                      }`}
                    >
                      {l.code === 'kn' ? 'ಕನ್ನಡ' : 'English'}
                    </button>
                  ))}
                </div>
                <button onClick={handleLogout} className="text-[#ef4444] font-medium flex items-center gap-2 px-4 py-2 hover:bg-[#f4f7fa] rounded-lg">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Mobile Bottom Bar (Quick Access) ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-6 py-2 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] flex justify-between items-center">
        {navItems.slice(0, 4).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 ${
                isActive(item.path) ? 'text-[#1B5E20]' : 'text-gray-400'
              }`}
            >
              <item.icon className={`w-6 h-6 ${isActive(item.path) ? 'fill-current' : ''}`} />
            </Link>
         ))}
         <button onClick={() => setMobileOpen(true)} className="text-gray-400">
            <Menu className="w-6 h-6" />
         </button>
      </div>
    </>
  );
};

export default Navbar;
