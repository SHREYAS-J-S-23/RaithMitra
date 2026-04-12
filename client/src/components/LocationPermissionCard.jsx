import React, { useState, useEffect } from 'react';
import { MapPin, AlertCircle, Check } from 'lucide-react';

/**
 * Location Permission Card
 * Shows user that location is being used for weather alerts
 * Displayed once, can be dismissed
 */
const LocationPermissionCard = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);

  useEffect(() => {
    // Check if user has given location permission before
    const locationDismissed = localStorage.getItem('location_permission_dismissed');
    
    if (!locationDismissed && navigator.geolocation) {
      // Request permission
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setHasLocation(true);
          setIsVisible(false);
        },
        (error) => {
          // Show card if permission denied or needed
          setIsVisible(!locationDismissed);
        }
      );
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('location_permission_dismissed', 'true');
    setIsVisible(false);
  };

  if (!isVisible || hasLocation) return null;

  return (
    <div className="fixed bottom-6 left-6 max-w-sm bg-white rounded-2xl shadow-lg border border-amber-200 p-4 z-40 animate-slide-up">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          <MapPin className="w-5 h-5 text-amber-600" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-slate-900 text-sm mb-1">
            Location Access Needed
          </h3>
          <p className="text-xs text-slate-600 mb-3">
            We need your location to send weather alerts and improve farm recommendations. Your location is only used locally and never stored.
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleDismiss}
              className="flex-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              Not Now
            </button>
            <button
              onClick={() => {
                handleDismiss();
                // Location will be requested automatically by useLiveLocation hook
              }}
              className="flex-1 px-3 py-1.5 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition flex items-center justify-center gap-1"
            >
              <Check className="w-3 h-3" />
              Got it
            </button>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="text-slate-400 hover:text-slate-600 transition"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default LocationPermissionCard;
