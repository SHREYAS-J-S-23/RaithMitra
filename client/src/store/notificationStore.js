import { create } from 'zustand';

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  soundEnabled: true,
  toastMessage: null,
  currentLocation: null, // Added for weather location display
  weatherData: null, // Added for current weather data

  // Add notification
  addNotification: (notification) => {
    const id = Date.now();
    const newNotif = {
      id,
      timestamp: new Date(),
      isRead: false,
      ...notification,
    };

    set((state) => ({
      notifications: [newNotif, ...state.notifications].slice(0, 50), // Keep last 50
      unreadCount: state.unreadCount + 1,
    }));

    // Save to localStorage
    const current = JSON.parse(localStorage.getItem('notifications') || '[]');
    localStorage.setItem('notifications', JSON.stringify([newNotif, ...current].slice(0, 50)));

    return id;
  },

  // Mark as read
  markAsRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));

    // Update localStorage
    const current = JSON.parse(localStorage.getItem('notifications') || '[]');
    localStorage.setItem(
      'notifications',
      JSON.stringify(current.map((n) => (n.id === id ? { ...n, isRead: true } : n)))
    );
  },

  // Mark all as read
  markAllAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));

    const current = JSON.parse(localStorage.getItem('notifications') || '[]');
    localStorage.setItem(
      'notifications',
      JSON.stringify(current.map((n) => ({ ...n, isRead: true })))
    );
  },

  // Clear notifications
  clearAll: () => {
    set({
      notifications: [],
      unreadCount: 0,
    });
    localStorage.setItem('notifications', '[]');
  },

  // Remove notification
  removeNotification: (id) => {
    set((state) => {
      const notification = state.notifications.find((n) => n.id === id);
      return {
        notifications: state.notifications.filter((n) => n.id !== id),
        unreadCount: notification && !notification.isRead ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
      };
    });

    const current = JSON.parse(localStorage.getItem('notifications') || '[]');
    localStorage.setItem('notifications', JSON.stringify(current.filter((n) => n.id !== id)));
  },

  // Filter notifications
  getFilteredNotifications: (filter) => {
    const all = get().notifications;
    if (filter === 'harvest') return all.filter((n) => n.category === 'harvest');
    if (filter === 'weather') return all.filter((n) => n.category === 'weather');
    return all;
  },

  // Toggle sound
  toggleSound: () => {
    set((state) => ({
      soundEnabled: !state.soundEnabled,
    }));
  },

  // Set current location from weather API
  setCurrentLocation: (location) => {
    set({ currentLocation: location });
  },

  // Set current weather data
  setWeatherData: (weatherData) => {
    set({ weatherData });
  },

  // Load from localStorage
  loadNotifications: () => {
    const stored = JSON.parse(localStorage.getItem('notifications') || '[]');
    const unread = stored.filter((n) => !n.isRead).length;
    set({
      notifications: stored,
      unreadCount: unread,
    });
  },

  // Show toast
  showToast: (message) => {
    set({ toastMessage: message });
    setTimeout(() => set({ toastMessage: null }), 3000);
  },

  // Toggle pin notification
  togglePinNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isPinned: !n.isPinned } : n
      ),
    }));

    // Update localStorage
    const current = JSON.parse(localStorage.getItem('notifications') || '[]');
    localStorage.setItem(
      'notifications',
      JSON.stringify(current.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n)))
    );
  },

  // Prevent duplicates
  isDuplicate: (title) => {
    const existing = get().notifications.find(
      (n) =>
        n.title === title &&
        new Date(n.timestamp).getTime() > Date.now() - 60 * 60 * 1000 // Within last hour
    );
    return !!existing;
  },
}));

export default useNotificationStore;
