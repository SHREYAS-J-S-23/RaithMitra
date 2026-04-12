/**
 * Notification System Integration Guide
 *
 * This file demonstrates how to integrate the notification system with your existing code.
 */

import useNotificationStore from '../store/notificationStore';
import { generateHarvestNotification, generateWeatherNotifications, playNotificationSound } from '../utils/notificationManager';

/**
 * EXAMPLE 1: Adding a harvest notification from CropManager
 * 
 * In your CropManager.jsx, after a crop is added/updated:
 */
export const addHarvestNotificationExample = (crop) => {
  const { addNotification, isDuplicate } = useNotificationStore();

  // This will only show notifications at specific days
  const daysLeft = Math.ceil(
    (new Date(crop.harvestDate) - new Date()) / (1000 * 60 * 60 * 24)
  );

  const notification = generateHarvestNotification(daysLeft);
  
  if (notification && !isDuplicate(notification.title)) {
    addNotification({
      ...notification,
      cropName: crop.name,
      cropId: crop.id,
      harvestDate: crop.harvestDate,
    });
  }
};

/**
 * EXAMPLE 2: Testing notifications with dummy data
 * 
 * Add this to your component to test:
 */
export const testNotifications = () => {
  const { addNotification, showToast } = useNotificationStore();

  // Test harvest notification
  addNotification({
    title: 'Test: Harvest in 3 Days',
    description: 'This is a test notification to verify the system is working.',
    category: 'harvest',
    priority: 'high',
    icon: '🌾',
  });

  // Test weather notification
  addNotification({
    title: 'Test: Heavy Rain Alert',
    description: 'This is a test weather notification.',
    category: 'weather',
    priority: 'high',
    icon: '🌧️',
  });

  showToast('Test notifications added! Check the bell icon.');
};

/**
 * EXAMPLE 3: Manually trigger a weather notification
 * 
 * Use this in your Weather component if you fetch weather separately:
 */
export const checkWeatherAndNotify = (weatherData) => {
  const { addNotification, isDuplicate } = useNotificationStore();

  const notifications = generateWeatherNotifications(weatherData);
  
  notifications.forEach((notif) => {
    if (!isDuplicate(notif.title)) {
      addNotification(notif);
      console.log('Weather notification added:', notif.title);
    }
  });
};

/**
 * EXAMPLE 4: Using notifications in a React component
 * 
 * In any component:
 */
export const NotificationComponentExample = () => {
  const { addNotification, showToast } = useNotificationStore();

  const handleSomeAction = () => {
    // Add notification
    const id = addNotification({
      title: 'Action Completed',
      description: 'Your action has been completed successfully.',
      category: 'harvest',
      priority: 'medium',
      icon: '✅',
    });

    // Show toast
    showToast('Action completed! Check notifications for details.');
  };

  return (
    <button onClick={handleSomeAction}>
      Trigger Notification
    </button>
  );
};

/**
 * EXAMPLE 5: Connecting CropManager harvest dates to notifications
 * 
 * In CropManager.jsx useEffect:
 */
export const integrateCropNotifications = (crops) => {
  const { addNotification, isDuplicate } = useNotificationStore();

  crops.forEach((crop) => {
    if (!crop.harvestDate) return;

    const daysLeft = Math.ceil(
      (new Date(crop.harvestDate) - new Date()) / (1000 * 60 * 60 * 24)
    );

    // Check if notification should be shown
    if ([15, 3, 1].includes(daysLeft)) {
      const notification = generateHarvestNotification(daysLeft);

      if (notification && !isDuplicate(notification.title)) {
        addNotification({
          ...notification,
          cropName: crop.name,
          cropId: crop.id,
          harvestDate: crop.harvestDate,
        });
      }
    }
  });
};

/**
 * INTEGRATION STEPS:
 * 
 * 1. NO CHANGES NEEDED - NotificationCenter is already in Navbar
 * 2. NO CHANGES NEEDED - Notification hooks are already in App.jsx
 * 3. NO CHANGES NEEDED - localStorage persistence is automatic
 * 
 * OPTIONAL ENHANCEMENTS:
 * 
 * A. In CropManager.jsx:
 *    - Import integrateCropNotifications
 *    - Call it when crops are loaded/updated
 *    - This will trigger harvest notifications
 * 
 * B. In any component that fetches weather:
 *    - Import checkWeatherAndNotify
 *    - Call it when weather data is received
 * 
 * C. Add sound toggle in settings:
 *    - const { toggleSound, soundEnabled } = useNotificationStore();
 *    - <button onClick={toggleSound}>
 *      {soundEnabled ? '🔊 Sound On' : '🔇 Sound Off'}
 *    </button>
 * 
 * D. Add notification preferences in user settings:
 *    - Let users choose which types to receive (harvest, weather, etc.)
 *    - Filter notifications based on user preferences
 * 
 * DATABASE INTEGRATION (OPTIONAL):
 * 
 * To persist notifications to MongoDB instead of just localStorage:
 * 
 * 1. Add a Notification model in server/models/Notification.js
 * 2. Create a route POST /api/notifications in server/routes/
 * 3. Update notificationStore to sync with server:
 *    - When addNotification is called, also POST to server
 *    - When clearAll is called, also DELETE on server
 * 4. Load notifications from server on app startup
 * 
 * TESTING:
 * 
 * To test notifications without waiting for actual dates:
 * 1. Open Developer Console
 * 2. Go to Application > Local Storage
 * 3. Find entry for your domain
 * 4. Add mock notifications directly to 'notifications' key
 * 5. Or use the testNotifications() function from this file
 */
