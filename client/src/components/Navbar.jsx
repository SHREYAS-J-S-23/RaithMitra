import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Sprout, Activity, DollarSign, CreditCard, TrendingUp, Droplets, Lightbulb, LogOut, User, Menu, X, Leaf } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getTranslation, languages } from '../utils/language';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, language, setLanguage, user } = useAuthStore();

  const navItems = [
    { path: '/', icon: Home, label: getTranslation(language, 'dashboard'), labelKn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್' },
    { path: '/crops', icon: Sprout, label: 'Crops', labelKn: 'ಬೆಳೆ' },
    { path: '/disease', icon: Activity, label: 'Disease', labelKn: 'ರೋಗ' },
    { path: '/finance', icon: DollarSign, label: 'Finance', labelKn: 'ಹಣ' },
    { path: '/loans', icon: CreditCard, label: 'Loans', labelKn: 'ಸಾಲ' },
    { path: '/prices', icon: TrendingUp, label: 'Prices', labelKn: 'ಬೆಲೆ' },
    { path: '/irrigation', icon: Droplets, label: 'Irrigation', labelKn: 'ನೀರಾವರಿ' },
    { path: '/recommendations', icon: Lightbulb, label: 'AI Tips', labelKn: 'AI ಸಲಹೆ' },
  ];

  const handleLogout = () => { logout(); navigate('/login'); };
  const isActive = (path) => location.pathname === path;
  const getLabel = (item) => language === 'kn' ? item.labelKn : item.label;

  return (
    <>
      {/* ── Desktop Navbar ── */}
      <nav className="bg-[#1B5E20] border-b border-[#2E7D32] shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo Section */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <Leaf className="w-6 h-6 text-[#1B5E20]" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-[#FFF0D1] tracking-tight leading-none">
                  ರೈತಮಿತ್ರ
                </h1>
                <p className="text-[10px] font-medium text-[#A5D6A7] uppercase tracking-wider leading-none">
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
                      ? 'bg-[#E8F5E9] text-[#1B5E20] shadow-sm' 
                      : 'text-[#E8F5E9] hover:bg-[#2E7D32] hover:text-white'
                    }`}
                >
                  <item.icon className={`w-4 h-4 ${isActive(item.path) ? 'text-[#2E7D32]' : ''}`} />
                  {getLabel(item)}
                  {isActive(item.path) && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute bottom-0 left-0 right-0 h-1 bg-[#FBC02D] rounded-full mx-2 mb-1"
                    />
                  )}
                </Link>
              ))}
            </div>

            {/* Right Section: Language & User */}
            <div className="flex items-center gap-3">
              {/* Language Toggle */}
              <div className="hidden sm:flex bg-[#2E7D32] p-1 rounded-full border border-[#43A047]">
                {languages.map(l => (
                  <button 
                    key={l.code} 
                    onClick={() => setLanguage(l.code)}
                    className={`px-3 py-1 text-xs font-bold rounded-full transition-all ${
                      language === l.code 
                        ? 'bg-white text-[#1B5E20] shadow-sm' 
                        : 'text-white hover:text-[#E8F5E9]'
                    }`}
                  >
                    {l.code === 'kn' ? 'ಕ' : 'En'}
                  </button>
                ))}
              </div>

              {/* User Profile */}
              <div className="hidden md:flex items-center gap-3 pl-3 border-l border-[#43A047]">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-bold text-white max-w-[100px] truncate">{user?.name || 'Farmer'}</span>
                  <span className="text-[10px] text-[#A5D6A7]">{user?.district || 'Karnataka'}</span>
                </div>
                <div className="bg-[#43A047] p-2 rounded-full">
                  <User className="w-5 h-5 text-white" />
                </div>
              </div>

              {/* Logout Button */}
              <button 
                onClick={handleLogout} 
                className="hidden md:flex p-2 text-[#E8F5E9] hover:text-[#EF5350] transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>

              {/* Mobile Menu Toggle */}
              <button 
                onClick={() => setMobileOpen(!mobileOpen)} 
                className="lg:hidden p-2 text-white hover:bg-[#2E7D32] rounded-lg"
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
            className="lg:hidden bg-[#1B5E20] border-b border-[#2E7D32] overflow-hidden sticky top-16 z-40 shadow-xl"
          >
            <div className="px-4 py-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                    isActive(item.path)
                      ? 'bg-[#E8F5E9] text-[#1B5E20]'
                      : 'text-white hover:bg-[#2E7D32]'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {getLabel(item)}
                </Link>
              ))}
              <div className="border-t border-[#2E7D32] pt-4 mt-4 flex justify-between items-center">
                <div className="flex gap-2">
                  {languages.map(l => (
                    <button 
                      key={l.code} 
                      onClick={() => setLanguage(l.code)}
                      className={`px-4 py-2 text-sm font-bold rounded-lg ${
                        language === l.code ? 'bg-white text-[#1B5E20]' : 'bg-[#2E7D32] text-white'
                      }`}
                    >
                      {l.code === 'kn' ? 'ಕನ್ನಡ' : 'English'}
                    </button>
                  ))}
                </div>
                <button onClick={handleLogout} className="text-[#EF9A9A] font-medium flex items-center gap-2 px-4 py-2 hover:bg-[#2E7D32] rounded-lg">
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
