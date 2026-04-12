import { useEffect } from 'react';
import api from '../utils/api';
import useNotificationStore from '../store/notificationStore';
import { useAuthStore } from '../store/authStore';

/**
 * Hook to sync notifications with backend
 * Saves notifications to MongoDB and loads them on startup
 */
export const useNotificationSync = () => {
  const { notifications, addNotification, loadNotifications } = useNotificationStore();
  const { isAuthenticated, user } = useAuthStore();

  // Load notifications from backend on mount (if authenticated)
  useEffect(() => {
    const loadFromBackend = async () => {
      if (!isAuthenticated || !user?._id) {
        // If not authenticated, load from localStorage
        loadNotifications();
        return;
      }

      try {
        const response = await api.get('/notifications?filter=all');
        if (response?.data?.success && Array.isArray(response.data.data)) {
          // Save loaded notifications to store and localStorage
          const loaded = response.data.data.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );

          // Manually add each notification to the store
          loaded.forEach((notif) => {
            // Check if notification already exists in store
            const exists = notifications.find(n => n.id === notif._id);
            if (!exists) {
              addNotification({
                id: notif._id,
                title: notif.title,
                description: notif.description,
                category: notif.category,
                priority: notif.priority,
                icon: notif.icon,
                isRead: notif.isRead,
                isPinned: notif.isPinned,
                timestamp: notif.createdAt,
                location: notif.location,
              });
            }
          });

          console.log('[NotificationSync] Loaded', loaded.length, 'notifications from backend');
        }
      } catch (error) {
        console.log('[NotificationSync] Error loading notifications:', error.message);
        // Fall back to localStorage
        loadNotifications();
      }
    };

    loadFromBackend();
  }, [isAuthenticated, user?._id]);

  // Sync new notifications to backend (optional - only if you want to persist)
  const syncToBackend = async (notification) => {
    if (!isAuthenticated || !user?._id) {
      return;
    }

    try {
      const payload = {
        farmerId: user._id,
        title: notification.title,
        description: notification.description,
        category: notification.category,
        priority: notification.priority,
        icon: notification.icon,
        type: notification.type,
        relatedCropId: notification.relatedCropId,
        relatedCropName: notification.relatedCropName,
        location: notification.location,
      };

      await api.post('/notifications', payload);
      console.log('[NotificationSync] Saved notification to backend');
    } catch (error) {
      console.log('[NotificationSync] Error saving notification:', error.message);
      // Notifications will still be saved to localStorage
    }
  };

  return { syncToBackend };
};

export default useNotificationSync;
