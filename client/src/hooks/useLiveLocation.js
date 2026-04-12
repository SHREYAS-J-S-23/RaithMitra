import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

/**
 * Hook to get live location from browser's Geolocation API
 * Updates user location in auth store automatically
 */
export const useLiveLocation = () => {
  const { user, updateUserLocation } = useAuthStore();

  useEffect(() => {
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      console.log('[Location] Geolocation not supported by browser');
      return;
    }

    // Get initial location
    const getLocation = () => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          console.log(`[Location] Current: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          
          // Update auth store with location
          updateUserLocation({
            latitude,
            longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date(),
          });
        },
        (error) => {
          console.log('[Location] Error:', error.message);
          // Common reasons: user denied, timeout, service unavailable
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000, // Cache location for 5 minutes
        }
      );
    };

    // Get location immediately
    getLocation();

    // Watch location for real-time updates every 5 minutes
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        console.log(`[Location] Updated: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        
        updateUserLocation({
          latitude,
          longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date(),
        });
      },
      (error) => {
        console.log('[Location] Watch error:', error.message);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000, // Cache for 5 minutes
      }
    );

    // Cleanup
    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [updateUserLocation]);

  return user?.location || null;
};

export default useLiveLocation;
