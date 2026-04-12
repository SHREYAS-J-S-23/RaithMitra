# Smart Notification Bar - Implementation Guide

## ✅ Feature Overview

The Smart Notification Bar is a fully integrated, real-time notification system that displays weather forecasts and harvest reminders directly on your website. It features a premium glassmorphism design and seamlessly works with your existing codebase.

### Key Features Implemented:

✨ **Right-Side Notification Panel**

- Fixed right sidebar with smooth slide-in animation
- Glassmorphism design with backdrop blur effects
- Premium modern UI matching agriculture theme
- Mobile responsive with adaptive layout

🔔 **Notification Bell Icon**

- Fixed in the navbar with unread badge count
- Smooth animations and hover effects
- Quick access to notifications panel
- Shows "9+" for 10+ unread notifications

📱 **Full Notification Management**

- Mark individual notifications as read
- Mark all notifications as read at once
- Clear all notifications with one click
- Pin/unpin important alerts for priority viewing
- Delete individual notifications
- Search notifications by title/description

🌾 **Harvest Notifications**
Auto-generated alerts based on crop harvest dates:

- 15 days before: "Harvest is coming soon! Only 15 days left."
- 3 days before: "Urgent: Harvest starts in 3 days. Prepare resources."
- 1 day before: "Final Reminder: Harvest is tomorrow!"
- Harvest day: "Today is harvest day! Start harvesting operations."

🌤️ **Weather Forecast Notifications**
Real-time alerts from OpenWeather API:

- Rain expected: Plan irrigation and field work
- Heavy rain: Protect crops and improve drainage
- High wind: Secure plants and equipment
- High temperature: Monitor soil moisture and irrigation
- Storm alert: Take safety precautions immediately
- Frost warning: Protect sensitive plants

⚙️ **Smart Features**

- Real-time notification updates every 30 minutes for weather
- Harvest checks every hour
- Automatic duplicate prevention (within 1-hour window)
- Toast popup for new notifications
- Timestamps for each alert
- LocalStorage persistence
- MongoDB backend support for data persistence
- Auto-expire old notifications after 30 days

🎨 **UI/UX Features**

- Category filters (All, Harvest, Weather)
- Read/Unread filters
- Search bar with live filtering
- Priority color coding (Critical, High, Medium, Low)
- Category badges with emoji icons
- Smooth animations and transitions
- Dark/Light mode compatible
- Mobile responsive design

## 📁 File Structure

### Backend Files Created:

```
server/
├── models/
│   └── Notification.js          # MongoDB Notification schema
└── routes/
    └── notifications.js          # API endpoints for notifications
```

### Frontend Files Enhanced:

```
client/src/
├── components/
│   └── NotificationCenter.jsx    # Premium notification panel UI
├── hooks/
│   ├── useHarvestNotifications.js # Real crop data integration
│   ├── useWeatherNotifications.js # Forecast data fetching
│   └── useNotificationSync.js     # Backend synchronization
├── store/
│   └── notificationStore.js       # Zustand state management with pin feature
└── utils/
    └── notificationManager.js     # Enhanced alert generation logic
```

## 🚀 How It Works

### 1. **Harvest Notifications Flow**

```
useHarvestNotifications Hook
  ↓
Fetches crops from useCropStore
  ↓
Calculates days until harvest
  ↓
Generates alerts at 15, 3, 1, and 0 days
  ↓
Checks for duplicates (within 1 hour)
  ↓
Adds to notification store & localStorage
  ↓
Triggers toast & sound (if enabled)
  ↓
Displays in NotificationCenter panel
```

### 2. **Weather Notifications Flow**

```
useWeatherNotifications Hook
  ↓
Fetches user's location (lat/lon)
  ↓
Calls OpenWeather API for current + forecast
  ↓
Analyzes weather data & forecast
  ↓
Generates alerts for extreme conditions
  ↓
Checks for duplicates
  ↓
Adds to notification store
  ↓
Displays in NotificationCenter panel
```

### 3. **Data Flow**

```
Add Notification
  ↓
Update Zustand Store
  ↓
Save to localStorage (instant)
  ↓
Sync to MongoDB (optional via useNotificationSync)
  ↓
Update UI in real-time
```

## 🔧 API Endpoints

### GET `/api/notifications`

Get all notifications for logged-in farmer

- Query params: `category`, `filter` (all/read/unread)
- Returns: notifications array, unreadCount

### POST `/api/notifications`

Create a new notification

- Body: title, description, category, priority, icon, type, relatedCropId

### PUT `/api/notifications/:id/read`

Mark notification as read

### PUT `/api/notifications/mark-all-read`

Mark all notifications as read

### PUT `/api/notifications/:id/pin`

Toggle pin status of notification

### DELETE `/api/notifications/:id`

Delete a notification

### DELETE `/api/notifications`

Delete all notifications for user

## 🎯 Usage Examples

### Using Harvest Notifications

```javascript
import useHarvestNotifications from "./hooks/useHarvestNotifications";

// In your component
useHarvestNotifications();
// Automatically fetches crops from useCropStore and generates alerts
```

### Using Weather Notifications

```javascript
import useWeatherNotifications from "./hooks/useWeatherNotifications";

// In your component
useWeatherNotifications();
// Automatically fetches weather forecast and generates alerts
```

### Syncing with Backend

```javascript
import useNotificationSync from "./hooks/useNotificationSync";

// In your component
const { syncToBackend } = useNotificationSync();

// After creating a notification
syncToBackend(notificationObject);
```

### Accessing Notifications Store

```javascript
import useNotificationStore from "./store/notificationStore";

const {
  notifications,
  unreadCount,
  addNotification,
  markAsRead,
  markAllAsRead,
  removeNotification,
  clearAll,
  togglePinNotification,
  getFilteredNotifications,
  isDuplicate,
} = useNotificationStore();
```

## 🎨 Customization Guide

### Change Notification Colors

Edit `client/src/components/NotificationCenter.jsx`:

```javascript
const getCategoryColor = (category) => {
  switch (category) {
    case "harvest":
      return { badge: "bg-amber-100 text-amber-700" }; // Customize these
    case "weather":
      return { badge: "bg-blue-100 text-blue-700" };
  }
};
```

### Modify Harvest Alert Thresholds

Edit `client/src/hooks/useHarvestNotifications.js`:

```javascript
// Change these numbers to trigger alerts at different days
if ([15, 3, 1, 0].includes(daysLeft)) {
  // Change 15, 3, 1, 0 to your desired thresholds
}
```

### Customize Weather Alert Conditions

Edit `client/src/utils/notificationManager.js`:

```javascript
// Example: Change wind speed threshold for alerts
if (wind.speed && wind.speed > 20) {
  // Change 20 to your threshold
  // ...
}
```

### Adjust Check Intervals

- **Harvest checks**: `useHarvestNotifications.js` - Currently every 60 minutes
- **Weather checks**: `useWeatherNotifications.js` - Currently every 30 minutes

## 📱 Mobile Responsiveness

The notification panel is fully responsive:

- **Desktop**: Fixed right sidebar (max-width: 28rem)
- **Tablet**: Adapts to available screen width
- **Mobile**: Full-width with proper touch interactions
- **Animations**: Smooth slide-in/out on all devices

## 🔐 Security Notes

- Backend API requires authentication (middleware applied)
- Notifications are user-specific (filtered by farmerId)
- Auto-expiration after 30 days prevents data bloat
- CORS enabled for your domain

## ⚡ Performance Optimizations

- **Memoization**: Notifications sorted only when needed
- **Debouncing**: Search filters applied efficiently
- **Index**: MongoDB indexes on farmerId, createdAt, isRead
- **Auto-cleanup**: Old notifications auto-deleted after 30 days
- **Local**: localStorage caching for faster UI updates

## 🎯 Future Enhancements (Optional)

1. **Sound Alert Toggle**: Enable/disable notification sounds

```javascript
useNotificationStore().toggleSound();
```

2. **Dark Mode**: Fully compatible with dark mode via Tailwind dark: prefix

3. **Notification Preferences**: User-defined alert thresholds

4. **Email Integration**: Send critical alerts via email

5. **SMS Alerts**: Send harvest reminders via SMS for important milestones

6. **Custom Notification Types**: Extend with loan reminders, fertilizer schedules, etc.

## 🐛 Troubleshooting

### Notifications Not Appearing

- Check if user location is properly set (lat/lon in farmer profile)
- Verify OpenWeather API key in `.env`
- Check browser console for errors

### Weather Alerts Not Triggering

- Ensure VITE_WEATHER_API_KEY is set in client/.env
- Verify location data is loaded from user profile
- Check weather API limits (1000 calls/min)

### Harvest Alerts Not Showing

- Ensure crops are created in CropManager with harvest dates
- Check that useCropStore is properly fetching crops
- Verify expectedHarvest field exists on crop documents

### localStorage Full

- Clear old notifications: `useNotificationStore().clearAll()`
- Increase storage limit or use backend sync exclusively

## 📊 Database Schema

### Notification Document

```javascript
{
  _id: ObjectId,
  farmerId: ObjectId,              // Reference to Farmer
  title: String,                   // Notification title
  description: String,             // Full description
  category: "harvest|weather|general",
  priority: "low|medium|high|critical",
  icon: String,                    // Emoji or icon
  type: String,                    // harvest_15days, rain, heavy_rain, etc.
  relatedCropId: ObjectId,         // Optional crop reference
  relatedCropName: String,         // Crop name for display
  location: String,                // Weather location
  isRead: Boolean,                 // Read status
  isPinned: Boolean,               // Pinned status
  createdAt: Date,                 // Creation timestamp
  expiresAt: Date,                 // Auto-delete after 30 days (TTL index)
}
```

## 🎉 Summary

Your Smart Notification Bar is now fully integrated with:

- ✅ Production-ready code
- ✅ Real harvest alerts from crop data
- ✅ Real weather alerts from API
- ✅ Beautiful glassmorphism UI
- ✅ Full mobile responsiveness
- ✅ Backend MongoDB sync
- ✅ Comprehensive filtering & search
- ✅ Agriculture green theme
- ✅ Smooth animations
- ✅ No breaking changes to existing code

The system automatically displays important updates while maintaining your current UI design and functionality!
