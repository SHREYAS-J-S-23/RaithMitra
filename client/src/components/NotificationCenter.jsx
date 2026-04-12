import React, { useState, useEffect, useRef } from 'react';
import { Bell, X, Trash2, Check, Pin, PinOff } from 'lucide-react';
import useNotificationStore from '../store/notificationStore';
import { formatTimestamp, getPriorityColor, getPriorityBadgeColor } from '../utils/notificationManager';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationCenter = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState('all'); // all, harvest, weather
  const [readFilter, setReadFilter] = useState('all'); // all, read, unread
  const panelRef = useRef(null);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
    getFilteredNotifications,
    togglePinNotification,
  } = useNotificationStore();

  // Close panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Get filtered notifications
  let filteredNotifs = filter === 'all' ? notifications : getFilteredNotifications(filter);

  // Apply read filter
  if (readFilter === 'read') {
    filteredNotifs = filteredNotifs.filter(n => n.isRead);
  } else if (readFilter === 'unread') {
    filteredNotifs = filteredNotifs.filter(n => !n.isRead);
  }

  // Sort by pinned first, then by timestamp
  filteredNotifs = filteredNotifs.sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0);
    }
    return new Date(b.timestamp) - new Date(a.timestamp);
  });

  const getCategoryColor = (category) => {
    switch (category) {
      case 'harvest':
        return { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-700' };
      case 'weather':
        return { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-700' };
      default:
        return { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-700' };
    }
  };

  const getCategoryLabel = (category) => {
    const labels = { harvest: '🌾 Harvest', weather: '🌤️ Weather', general: '📢 General' };
    return labels[category] || 'Notification';
  };


  return (
    <>
      {/* Bell Icon Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg transition-all hover:bg-emerald-50 group"
        aria-label="Notifications"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Bell className="w-5 h-5 text-gray-600 group-hover:text-emerald-600 transition-colors" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold text-white transform translate-x-1/2 -translate-y-1/2 bg-gradient-to-br from-red-500 to-red-600 rounded-full shadow-lg"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </motion.button>

      {/* Notification Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="fixed right-0 top-0 w-full max-w-md h-screen bg-white border-l border-emerald-200 shadow-2xl z-50 flex flex-col pt-20"
          >
            {/* Header */}
            <div className="px-4 py-4 border-b border-emerald-100 bg-gradient-to-r from-emerald-50 via-emerald-50 to-emerald-100/50 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-emerald-950">Notifications</h2>
                  <p className="text-xs text-emerald-600 mt-0.5">{filteredNotifs.length} {filteredNotifs.length === 1 ? 'notification' : 'notifications'}</p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-emerald-200 rounded-lg transition-colors group"
                >
                  <X className="w-5 h-5 text-emerald-700 group-hover:text-emerald-900" />
                </button>
              </div>

              {/* Filter Tabs */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  {['all', 'harvest', 'weather'].map((tab) => (
                    <motion.button
                      key={tab}
                      onClick={() => setFilter(tab)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-3 py-1.5 rounded-full font-medium text-xs transition-all ${
                        filter === tab
                          ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md shadow-emerald-300/30'
                          : 'bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      {tab === 'all' && '📋 All'}
                      {tab === 'harvest' && '🌾 Harvest'}
                      {tab === 'weather' && '🌤️ Weather'}
                    </motion.button>
                  ))}
                </div>

                <div className="flex gap-2">
                  {['all', 'unread', 'read'].map((tab) => (
                    <motion.button
                      key={tab}
                      onClick={() => setReadFilter(tab)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-2.5 py-1 rounded-full font-medium text-xs transition-all ${
                        readFilter === tab
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                          : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {tab === 'all' && 'All'}
                      {tab === 'unread' && `Unread (${unreadCount})`}
                      {tab === 'read' && 'Read'}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {notifications.length > 0 && (
              <div className="px-4 py-2 flex gap-2 border-b border-emerald-100 bg-emerald-50/50 backdrop-blur-sm">
                <button
                  onClick={() => markAllAsRead()}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-all shadow-sm hover:shadow-md"
                >
                  <Check className="w-4 h-4" /> Mark All Read
                </button>
                <button
                  onClick={() => clearAll()}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-red-500 text-white hover:bg-red-600 transition-all shadow-sm hover:shadow-md"
                >
                  <Trash2 className="w-4 h-4" /> Clear All
                </button>
              </div>
            )}

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-300 scrollbar-track-emerald-50">
              <AnimatePresence mode="popLayout">
                {filteredNotifs.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-8 text-center text-gray-500 flex flex-col items-center justify-center min-h-[300px]"
                  >
                    <Bell className="w-12 h-12 mx-auto mb-3 opacity-20 text-emerald-600" />
                    <p className="font-medium text-emerald-700">No notifications yet</p>
                    <p className="text-xs mt-1 text-emerald-600">
                      Check back soon for updates!
                    </p>
                  </motion.div>
                ) : (
                  <div className="divide-y divide-emerald-100">
                    {filteredNotifs.map((notif, idx) => {
                      const catColor = getCategoryColor(notif.category);
                      return (
                        <motion.div
                          key={notif.id}
                          layout
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: idx * 0.05 }}
                          onClick={() => !notif.isRead && markAsRead(notif.id)}
                          className={`p-4 cursor-pointer transition-all hover:bg-emerald-50/50 group relative overflow-hidden ${
                            !notif.isRead ? 'bg-white border-l-4 border-emerald-500' : 'bg-emerald-50/30 border-l-4 border-emerald-200'
                          } ${notif.isPinned ? 'ring-1 ring-yellow-400' : ''}`}
                        >
                          {/* Background gradient for pinned */}
                          {notif.isPinned && (
                            <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-100/20 rounded-full -mr-10 -mt-10 pointer-events-none" />
                          )}

                          <div className="relative z-10">
                            {/* Top row: Icon, Title, and Badge */}
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="flex items-start gap-2 flex-1">
                                <span className="text-xl flex-shrink-0 mt-0.5">{notif.icon || '📢'}</span>
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-semibold text-gray-900 text-sm leading-tight">{notif.title}</h4>
                                  <span className={`inline-block text-[10px] font-medium rounded-full px-2 py-0.5 mt-1 ${catColor.badge}`}>
                                    {getCategoryLabel(notif.category)}
                                  </span>
                                </div>
                              </div>

                              {/* Priority Badge */}
                              {notif.priority !== 'low' && (
                                <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 flex-shrink-0 ${getPriorityBadgeColor(notif.priority)}`}>
                                  {notif.priority.charAt(0).toUpperCase() + notif.priority.slice(1)}
                                </span>
                              )}
                            </div>

                            {/* Description */}
                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">{notif.description}</p>

                            {/* Meta info */}
                            <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
                              <span>{formatTimestamp(notif.timestamp)}</span>
                              {notif.location && <span>{notif.location}</span>}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              {/* Mark as read button */}
                              {!notif.isRead && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsRead(notif.id);
                                  }}
                                  className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-all shadow-sm"
                                >
                                  <Check className="w-3.5 h-3.5" /> Mark Read
                                </button>
                              )}

                              {/* Pin button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  togglePinNotification(notif.id);
                                }}
                                className={`px-2 py-1.5 rounded-lg transition-all shadow-sm ${
                                  notif.isPinned
                                    ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                                    : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                }`}
                                title={notif.isPinned ? 'Unpin' : 'Pin'}
                              >
                                {notif.isPinned ? (
                                  <PinOff className="w-3.5 h-3.5" />
                                ) : (
                                  <Pin className="w-3.5 h-3.5" />
                                )}
                              </button>

                              {/* Delete button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeNotification(notif.id);
                                }}
                                className="px-2 py-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-all shadow-sm"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Unread indicator */}
                          {!notif.isRead && (
                            <div className="absolute right-2 top-2 w-2 h-2 bg-emerald-500 rounded-full" />
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer - Empty State Button */}
            {notifications.length === 0 && (
              <div className="p-4 border-t border-emerald-100 bg-emerald-50/50 backdrop-blur-sm text-center">
                <p className="text-sm text-emerald-700 font-medium">Stay updated with notifications! 🌾</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay when panel is open */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/30 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default NotificationCenter;
