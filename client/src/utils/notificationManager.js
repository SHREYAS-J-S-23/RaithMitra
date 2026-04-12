/**
 * Notification Manager Utility
 * Helper functions for notification logic
 */

/**
 * Calculate days until harvest
 * @param {Date} harvestDate - The harvest date
 * @returns {number} Days remaining (negative if past)
 */
export const getDaysUntilHarvest = (harvestDate) => {
  const harvest = new Date(harvestDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  harvest.setHours(0, 0, 0, 0);
  const diff = harvest - today;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

/**
 * Generate harvest notification
 * @param {number} daysLeft - Days remaining
 * @returns {Object|null} Notification object or null
 */
export const generateHarvestNotification = (daysLeft) => {
  if (daysLeft === 15) {
    return {
      title: 'Harvest Coming Soon',
      description: 'Harvest is coming soon! Only 15 days left. Start preparing resources.',
      category: 'harvest',
      priority: 'medium',
      icon: '🌾',
    };
  }

  if (daysLeft === 3) {
    return {
      title: 'Urgent: Harvest in 3 Days',
      description: 'Urgent: Harvest starts in 3 days. Prepare resources and equipment.',
      category: 'harvest',
      priority: 'high',
      icon: '⚠️',
    };
  }

  if (daysLeft === 1) {
    return {
      title: 'Final Reminder: Harvest Tomorrow!',
      description: 'Final Reminder: Harvest is tomorrow! Double-check all preparations.',
      category: 'harvest',
      priority: 'critical',
      icon: '🚨',
    };
  }

  return null;
};

/**
 * Generate weather notification
 * @param {Object} weatherData - OpenWeather API response with current and forecast data
 * @returns {Array} Array of notification objects
 */
export const generateWeatherNotifications = (weatherData) => {
  const notifications = [];
  const seenAlerts = new Set(); // Prevent duplicates

  if (!weatherData) return notifications;

  const main = weatherData.main || {};
  const wind = weatherData.wind || {};
  const description = (weatherData.weather?.[0]?.main || '').toLowerCase();

  // ────── CURRENT WEATHER ALERTS ──────

  // Rain expected (but not extreme)
  if (description.includes('rain') && !notifications.some(n => n.title.includes('Rain'))) {
    notifications.push({
      title: 'Rain Expected',
      description: 'Rain expected soon. Plan irrigation and field work carefully. Improve drainage if needed.',
      category: 'weather',
      priority: 'medium',
      icon: '🌧️',
      type: 'rain',
    });
    seenAlerts.add('rain');
  }

  // Heavy rainfall
  if (description.includes('rain') && main.humidity && main.humidity > 80) {
    const matchingIndex = notifications.findIndex(n => n.title.includes('Rain'));
    if (matchingIndex > -1) {
      notifications[matchingIndex] = {
        title: 'Heavy Rainfall Alert',
        description: 'Heavy rainfall expected! Protect crops immediately and ensure proper drainage is working.',
        category: 'weather',
        priority: 'high',
        icon: '⛈️',
        type: 'heavy_rain',
      };
      seenAlerts.add('heavy_rain');
    }
  }

  // Storm alert
  if ((description.includes('thunder') || description.includes('storm')) && !seenAlerts.has('storm')) {
    notifications.push({
      title: 'Storm Alert',
      description: 'Storm forecast detected! Take safety precautions immediately. Secure structures and equipment.',
      category: 'weather',
      priority: 'critical',
      icon: '⚡',
      type: 'storm',
    });
    seenAlerts.add('storm');
  }

  // High wind
  if (wind.speed && wind.speed > 20 && !seenAlerts.has('wind')) {
    notifications.push({
      title: 'Strong Wind Warning',
      description: `Strong winds incoming (${Math.round(wind.speed)} km/h). Secure plants, trees, and equipment immediately.`,
      category: 'weather',
      priority: 'high',
      icon: '💨',
      type: 'wind',
    });
    seenAlerts.add('wind');
  }

  // Extreme heat
  if (main.temp && main.temp > 40 && !seenAlerts.has('heat')) {
    notifications.push({
      title: 'Extreme Heat Alert',
      description: `Extreme heat expected (${Math.round(main.temp)}°C). Increase irrigation frequency, monitor soil moisture closely.`,
      category: 'weather',
      priority: 'high',
      icon: '🌡️',
      type: 'heat',
    });
    seenAlerts.add('heat');
  }

  // High temperature (35-40°C)
  if (main.temp && main.temp > 35 && main.temp <= 40 && !seenAlerts.has('high_temp')) {
    notifications.push({
      title: 'High Temperature Alert',
      description: `Hot weather ahead (${Math.round(main.temp)}°C). Monitor soil moisture and adjust irrigation as needed.`,
      category: 'weather',
      priority: 'medium',
      icon: '☀️',
      type: 'heat',
    });
    seenAlerts.add('high_temp');
  }

  // Frost warning
  if (main.temp && main.temp < 0 && !seenAlerts.has('frost')) {
    notifications.push({
      title: 'Frost Warning',
      description: `Frost expected (${Math.round(main.temp)}°C). Protect sensitive plants immediately.`,
      category: 'weather',
      priority: 'high',
      icon: '❄️',
      type: 'frost',
    });
    seenAlerts.has('frost');
  }

  // ────── FORECAST-BASED ALERTS ──────

  if (weatherData.forecast && weatherData.forecast.length > 0) {
    const forecastHours = weatherData.forecast.slice(0, 8); // Next 24 hours

    // Check for upcoming rain/storms
    const hasRain = forecastHours.some(f => {
      const desc = (f.weather?.[0]?.main || '').toLowerCase();
      return desc.includes('rain') || desc.includes('storm');
    });

    if (hasRain && !seenAlerts.has('upcoming_rain')) {
      const avgRain = forecastHours.reduce((acc, f) => acc + (f.rain?.['3h'] || 0), 0);
      if (avgRain > 0 && !seenAlerts.has('rain')) {
        notifications.push({
          title: 'Upcoming Rainfall in Next 24h',
          description: `Rainfall is expected in the next 24 hours. Prepare fields and check drainage systems.`,
          category: 'weather',
          priority: 'medium',
          icon: '🌧️',
          type: 'rain',
        });
        seenAlerts.add('upcoming_rain');
      }
    }

    // Check for wind conditions
    const maxWind = Math.max(...forecastHours.map(f => f.wind?.speed || 0));
    if (maxWind > 25 && !seenAlerts.has('forecasted_wind')) {
      notifications.push({
        title: 'Strong Winds Forecasted',
        description: `Strong winds (up to ${Math.round(maxWind)} km/h) are predicted. Secure loose structures.`,
        category: 'weather',
        priority: 'high',
        icon: '💨',
        type: 'wind',
      });
      seenAlerts.add('forecasted_wind');
    }
  }

  return notifications;
};

/**
 * Format timestamp
 * @param {Date} date - Date object
 * @returns {string} Formatted time string
 */
export const formatTimestamp = (date) => {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return new Date(date).toLocaleDateString();
};

/**
 * Play notification sound
 */
export const playNotificationSound = () => {
  // Use Web Audio API for a simple beep
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  } catch (error) {
    console.log('Audio not available:', error);
  }
};

/**
 * Get priority color
 * @param {string} priority - Notification priority
 * @returns {string} Tailwind color class
 */
export const getPriorityColor = (priority) => {
  switch (priority) {
    case 'critical':
      return 'border-red-500 bg-red-50';
    case 'high':
      return 'border-orange-500 bg-orange-50';
    case 'medium':
      return 'border-yellow-500 bg-yellow-50';
    default:
      return 'border-blue-500 bg-blue-50';
  }
};

/**
 * Get priority badge color
 * @param {string} priority - Notification priority
 * @returns {string} Tailwind color class
 */
export const getPriorityBadgeColor = (priority) => {
  switch (priority) {
    case 'critical':
      return 'bg-red-100 text-red-700';
    case 'high':
      return 'bg-orange-100 text-orange-700';
    case 'medium':
      return 'bg-yellow-100 text-yellow-700';
    default:
      return 'bg-blue-100 text-blue-700';
  }
};
