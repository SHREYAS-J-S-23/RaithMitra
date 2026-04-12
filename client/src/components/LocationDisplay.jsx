import React from 'react';
import { MapPin } from 'lucide-react';
import useLocationDetection from '../hooks/useLocationDetection';
import { motion } from 'framer-motion';

/**
 * Component to display user's current location
 * Shows location in card format: "YOUR LOCATION - City, Country"
 */
const LocationDisplay = () => {
  const { locationData, loading } = useLocationDetection();

  if (!locationData) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-to-r from-emerald-50 to-emerald-100 border border-emerald-200 shadow-sm"
    >
      <div className="flex-shrink-0">
        <div className="p-2 bg-emerald-500/20 rounded-full">
          <MapPin className="w-5 h-5 text-emerald-600" />
        </div>
      </div>
      <div className="flex-1">
        <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">Your Location</p>
        <p className="text-base font-bold text-emerald-950">
          {locationData.city}, {locationData.country}
        </p>
      </div>
      {loading && (
        <div className="flex-shrink-0">
          <div className="animate-spin">
            <div className="w-4 h-4 border-2 border-emerald-300 border-t-emerald-600 rounded-full" />
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default LocationDisplay;
