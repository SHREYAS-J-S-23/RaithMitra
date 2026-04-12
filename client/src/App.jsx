import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import useNotificationStore from './store/notificationStore';
import { getTranslation } from './utils/language';
import useHarvestNotifications from './hooks/useHarvestNotifications';
import useWeatherNotifications from './hooks/useWeatherNotifications';
import useLiveLocation from './hooks/useLiveLocation';

// Layout Components
import Navbar from './components/Navbar';
import Timmanna from './components/Timmanna';
import NotificationToast from './components/NotificationToast';
import LocationPermissionCard from './components/LocationPermissionCard';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CropManager from './pages/CropManager';
import DiseaseDetector from './pages/DiseaseDetector';
import FinanceTracker from './pages/FinanceTracker';
import LoanManager from './pages/LoanManager';
import MarketPrices from './pages/MarketPrices';
import Marketplace from './pages/Marketplace';
import IrrigationPlanner from './pages/IrrigationPlanner';
import Recommendations from './pages/Recommendations';
import DiseaseHistory from './pages/DiseaseHistory';

const App = () => {
  const { isAuthenticated, validateToken, language } = useAuthStore();
  const { loadNotifications, toastMessage, showToast } = useNotificationStore();
  const [toasts, setToasts] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  // Initialize notifications from localStorage
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Show toast if new message
  useEffect(() => {
    if (toastMessage) {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        {
          id,
          message: toastMessage,
        },
      ]);

      // Auto remove toast
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    }
  }, [toastMessage]);

  // Mock harvest data for testing (replace with real data from CropManager)
  // const mockCrops = [];

  // Use notification hooks - they fetch data from stores automatically
  useHarvestNotifications(); // Fetches crops from useCropStore
  useWeatherNotifications(); // Fetches location from user data
  useLiveLocation(); // Track user's live location for weather alerts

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
            <Route path="/marketplace" element={<Marketplace />} />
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

      {/* Location Permission Card */}
      <LocationPermissionCard />

      {/* Toast Notifications */}
      {toasts.map((toast) => (
        <NotificationToast
          key={toast.id}
          type="info"
          message={toast.message}
          onClose={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
        />
      ))}
    </div>
  );
};

export default App;
