import { useEffect, useState } from 'react';
import useNotificationStore from '../store/notificationStore';
import { generateWeatherNotifications, playNotificationSound } from '../utils/notificationManager';
import { useAuthStore } from '../store/authStore';

/**
 * Hook to fetch weather forecast data and trigger notifications
 * Checks every 30 minutes for weather alerts
 */
export const useWeatherNotifications = () => {
  const { addNotification, isDuplicate, soundEnabled, setCurrentLocation, setWeatherData } = useNotificationStore();
  const { user } = useAuthStore();
  const [lastWeather, setLastWeather] = useState(null);
  const [hasLocation, setHasLocation] = useState(false);

  useEffect(() => {
    // Check if location is available and update state
    if (user?.lat && user?.lon) {
      setHasLocation(true);
    }
  }, [user?.lat, user?.lon]);

  useEffect(() => {
    // Only start fetching weather if location is available
    if (!hasLocation) {
      console.log('[Weather] Waiting for location data...');
      return;
    }

    const fetchWeatherForecast = async () => {
      try {
        const apiKey = import.meta.env.VITE_WEATHER_API_KEY || 'demo_key';
        const latitude = user?.lat || 12.9716; // Default to Bangalore
        const longitude = user?.lon || 77.5946;

        if (!latitude || !longitude) return;

        // Fetch current weather
        const currentResponse = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`
        );

        if (!currentResponse.ok) throw new Error('Weather fetch failed');

        const currentWeatherData = await currentResponse.json();

        // Fetch 5-day forecast for better alert generation
        const forecastResponse = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`
        );

        let forecastData = null;
        if (forecastResponse.ok) {
          forecastData = await forecastResponse.json();
        }

        console.log('[Weather] Fetched:', currentWeatherData.name, currentWeatherData.weather[0]?.main);

        // Update current location display and weather data
        setCurrentLocation(`${currentWeatherData.name}, ${currentWeatherData.sys?.country || ''}`);
        setWeatherData(currentWeatherData);

        // Create combined weather object for notification generation
        const weatherDataForNotif = {
          ...currentWeatherData,
          forecast: forecastData?.list || [],
        };

        // Only create notifications if weather changed significantly
        if (JSON.stringify(weatherDataForNotif) !== JSON.stringify(lastWeather)) {
          const notifications = generateWeatherNotifications(weatherDataForNotif);

          notifications.forEach((notif) => {
            if (!isDuplicate(notif.title)) {
              addNotification({
                ...notif,
                location: `${currentWeatherData.name}, ${currentWeatherData.sys?.country}`,
              });

              if (soundEnabled) {
                playNotificationSound();
              }

              console.log(`[Weather Notification] ${notif.title}`);
            }
          });

          setLastWeather(weatherDataForNotif);
        }
      } catch (error) {
        console.log('[Weather] Fetch error:', error.message);
      }
    };

    // Fetch immediately
    fetchWeatherForecast();

    // Fetch every 30 minutes
    const interval = setInterval(fetchWeatherForecast, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, [hasLocation, user?.lat, user?.lon, addNotification, isDuplicate, soundEnabled, lastWeather, setCurrentLocation, setWeatherData]);
};

export default useWeatherNotifications;
