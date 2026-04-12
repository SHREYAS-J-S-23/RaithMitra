import { useEffect, useState } from 'react';
import useNotificationStore from '../store/notificationStore';
import { useAuthStore } from '../store/authStore';

/**
 * Hook to detect location using Weather API
 * Gets location name and coordinates from OpenWeather API
 */
export const useLocationDetection = () => {
  const { user, updateUserLocation } = useAuthStore();
  const { setCurrentLocation } = useNotificationStore();
  const [locationData, setLocationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const detectLocation = async () => {
      try {
        setLoading(true);
        setError(null);

        // Try to get browser location first
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              const { latitude, longitude } = position.coords;
              
              // Use Weather API to get location name (reverse geocoding)
              const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
              if (!apiKey) {
                console.warn('[Location] Weather API key not configured');
                setLoading(false);
                return;
              }

              try {
                const response = await fetch(
                  `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`
                );

                if (response.ok) {
                  const data = await response.json();
                  const locationName = data.name;
                  const countryCode = data.sys?.country;
                  
                  const location = {
                    city: locationName,
                    country: countryCode,
                    latitude,
                    longitude,
                    timestamp: new Date(),
                  };

                  setLocationData(location);
                  
                  // Update auth store
                  updateUserLocation({
                    latitude,
                    longitude,
                    city: locationName,
                    country: countryCode,
                    accuracy: position.coords.accuracy,
                    timestamp: new Date(),
                  });

                  // Update notification store current location
                  setCurrentLocation(`${locationName}, ${countryCode}`);

                  console.log(`[Location] Detected: ${locationName}, ${countryCode}`);
                } else {
                  throw new Error('Failed to fetch location from Weather API');
                }
              } catch (apiError) {
                console.error('[Location] Weather API error:', apiError);
                // Still save coordinates even if we can't get name
                updateUserLocation({
                  latitude,
                  longitude,
                  accuracy: position.coords.accuracy,
                  timestamp: new Date(),
                });
                setLocationData({
                  city: latitude.toFixed(4),
                  country: longitude.toFixed(4),
                  latitude,
                  longitude,
                  timestamp: new Date(),
                });
              }

              setLoading(false);
            },
            (geoError) => {
              console.log('[Location] Geolocation error:', geoError.message);
              setError(geoError.message);
              setLoading(false);
            },
            {
              enableHighAccuracy: false,
              timeout: 10000,
              maximumAge: 300000,
            }
          );
        } else {
          console.warn('[Location] Geolocation not supported');
          setError('Geolocation not supported by browser');
          setLoading(false);
        }
      } catch (err) {
        console.error('[Location] Detection error:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    detectLocation();
  }, [updateUserLocation, setCurrentLocation]);

  return { locationData, loading, error };
};

export default useLocationDetection;
