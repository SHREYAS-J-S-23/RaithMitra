import React, { useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { getTranslation } from './utils/language';

// Layout Components
import Navbar from './components/Navbar';
import Timmanna from './components/Timmanna';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CropManager from './pages/CropManager';
import DiseaseDetector from './pages/DiseaseDetector';
import FinanceTracker from './pages/FinanceTracker';
import LoanManager from './pages/LoanManager';
import MarketPrices from './pages/MarketPrices';
import IrrigationPlanner from './pages/IrrigationPlanner';
import Recommendations from './pages/Recommendations';
import DiseaseHistory from './pages/DiseaseHistory';

const App = () => {
  const { isAuthenticated, validateToken, language } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Validate token and redirect if not authenticated
    const checkAuth = async () => {
      const isValid = await validateToken();

      if (!isValid && location.pathname !== '/login' && location.pathname !== '/register') {
        navigate('/login');
      }

      if (isValid && (location.pathname === '/login' || location.pathname === '/register')) {
        navigate('/');
      }
    };

    checkAuth();
  }, [location.pathname, navigate, validateToken]);

  // Show loading while validating token
  if (isAuthenticated === null
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">{getTranslation(language, 'loading')}</p>
        </div>
      </div>
    );
  }

  // Public routes (no navbar)
  if (location.pathname === '/login' || location.pathname === '/register') {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    );
  }

  // Protected routes with navbar
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-main)' }}>
      <Navbar />

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/crops" element={<CropManager />} />
            <Route path="/disease" element={<DiseaseDetector />} />
            <Route path="/finance" element={<FinanceTracker />} />
            <Route path="/loans" element={<LoanManager />} />
            <Route path="/prices" element={<MarketPrices />} />
            <Route path="/market" element={<MarketPrices />} />
            <Route path="/irrigation" element={<IrrigationPlanner />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/disease-history" element={<DiseaseHistory />} />
          </Routes>
        </div>
      </main>

      {/* Voice Assistant */}
      <Timmanna />
    </div>
  );
};

export default App;
