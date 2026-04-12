import { useEffect } from 'react';
import useNotificationStore from '../store/notificationStore';
import { getDaysUntilHarvest, generateHarvestNotification, playNotificationSound } from '../utils/notificationManager';
import { useCropStore } from '../store/cropStore';

/**
 * Hook to monitor harvest dates and trigger notifications
 * Checks daily for harvest reminders
 */
export const useHarvestNotifications = () => {
  const { addNotification, isDuplicate, soundEnabled } = useNotificationStore();
  const { crops } = useCropStore();

  useEffect(() => {
    if (!crops || crops.length === 0) return;

    // Check harvest dates
    const checkHarvestDates = () => {
      crops.forEach((crop) => {
        if (!crop.expectedHarvest) return;

        const daysLeft = getDaysUntilHarvest(crop.expectedHarvest);

        // Trigger notifications at specific milestones
        // Also check for harvest day (0 days left)
        if ([15, 3, 1, 0].includes(daysLeft)) {
          let notif;

          if (daysLeft === 0) {
            notif = {
              title: 'Today is Harvest Day!',
              description: `Today is harvest day for ${crop.cropName}! Start harvesting operations immediately.`,
              category: 'harvest',
              priority: 'critical',
              icon: '🚀',
              type: 'harvest_today',
            };
          } else {
            notif = generateHarvestNotification(daysLeft);
          }

          if (notif && !isDuplicate(notif.title)) {
            addNotification({
              ...notif,
              relatedCropId: crop._id,
              relatedCropName: crop.cropName,
              location: null,
            });

            // Play sound if enabled
            if (soundEnabled) {
              playNotificationSound();
            }

            console.log(`[Harvest Notification] ${notif.title} for ${crop.cropName}`);
          }
        }
      });
    };

    // Check immediately
    checkHarvestDates();

    // Check every hour
    const interval = setInterval(checkHarvestDates, 60 * 60 * 1000);

    return () => clearInterval(interval);
  }, [crops, addNotification, isDuplicate, soundEnabled]);
};

export default useHarvestNotifications;
