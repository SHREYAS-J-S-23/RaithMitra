# Notification System Documentation

## Overview

A production-ready notification system for the Krishimitra Farmer's App that provides real-time alerts for harvest dates, weather conditions, and other critical farm events.

## Features

### ✅ Core Features

- **Harvest Alerts**: Automatic reminders 15 days, 3 days, and 1 day before harvest
- **Weather Alerts**: Real-time weather warnings (heavy rain, strong wind, extreme heat, frost)
- **Desktop-style Notification Panel**: Fixed right-side panel with bell icon and badge count
- **Toast Notifications**: Pop-up notifications for new alerts
- **Notification Filtering**: View All, Harvest-only, or Weather-only notifications
- **Persistent Storage**: localStorage and optional database persistence
- **Sound Toggle**: Enable/disable notification sounds
- **Mark as Read**: Individual notification or mark all as read
- **Timestamp Tracking**: Relative time display (e.g., "5m ago")
- **Priority Badges**: Visual indicators for critical, high, medium, and low priority alerts
- **Dark Mode Compatible**: Matches your existing Tailwind CSS theme
- **Mobile Responsive**: Works on all screen sizes
- **Duplicate Prevention**: Prevents duplicate notifications within the same hour

## Architecture

### Store (Zustand)

**File:** `client/src/store/notificationStore.js`

Manages global notification state:

- Notifications array
- Unread count badge
- Sound settings
- Toast messages
- Filter state

### Components

#### NotificationCenter

**File:** `client/src/components/NotificationCenter.jsx`

Main UI component featuring:

- Bell icon button with badge count
- Slide-in right panel with animation
- Filter tabs (All, Harvest, Weather)
- Notification list with scroll
- Mark as read and delete actions
- Clear all and mark all read buttons

#### NotificationToast

**File:** `client/src/components/NotificationToast.jsx`

Toast pop-up for new notifications:

- Auto-dismisses after 5 seconds
- Type variants: success, error, warning, info
- Top-right corner positioning
- Close button

### Hooks

#### useHarvestNotifications

**File:** `client/src/hooks/useHarvestNotifications.js`

Monitors crop harvest dates and triggers notifications:

- Checks daily for milestones (15, 3, 1 days before harvest)
- Automatically adds notifications to store
- Plays sound if enabled
- Prevents duplicates

#### useWeatherNotifications

**File:** `client/src/hooks/useWeatherNotifications.js`

Fetches weather data and triggers alerts:

- Checks every 30 minutes
- Compares with OpenWeatherMap API
- Triggers alerts for:
  - Heavy rainfall
  - Strong wind (>20 km/h)
  - Extreme heat (>40°C)
  - Frost warning (<0°C)
- Requires user location in auth store

### Utils

#### notificationManager.js

**File:** `client/src/utils/notificationManager.js`

Helper functions:

- `getDaysUntilHarvest()` - Calculate days until harvest
- `generateHarvestNotification()` - Create harvest alerts
- `generateWeatherNotifications()` - Create weather alerts
- `formatTimestamp()` - Format relative time
- `playNotificationSound()` - Play beep sound
- `getPriorityColor()` - Get Tailwind color for priority
- More utility functions...

## Usage

### Basic Usage (Already Integrated)

The notification system is already fully integrated into your app:

1. **NotificationCenter** appears in the navbar (bell icon)
2. **Harvest hooks** check crop dates automatically
3. **Weather hooks** fetch weather every 30 minutes
4. **localStorage** persists notifications across sessions

### Adding Custom Notifications

In any component:

```jsx
import useNotificationStore from "../store/notificationStore";

const MyComponent = () => {
  const { addNotification, showToast } = useNotificationStore();

  const handleAction = () => {
    // Add notification
    addNotification({
      title: "Crop Updated",
      description: "Tomato crop details have been updated successfully.",
      category: "harvest",
      priority: "medium",
      icon: "🌱",
    });

    // Show toast
    showToast("Crop updated! Check notifications.");
  };

  return <button onClick={handleAction}>Update Crop</button>;
};
```

### Connecting CropManager Harvest Dates

In `client/src/pages/CropManager.jsx`:

```jsx
import { integrateCropNotifications } from "../utils/notificationIntegration";

const CropManager = () => {
  const { crops } = useCropStore();

  useEffect(() => {
    // Integrate harvest notifications when crops change
    integrateCropNotifications(crops);
  }, [crops]);

  // rest of component...
};
```

### Testing Notifications

In the browser console:

```javascript
// Import the utility
import { testNotifications } from "@/utils/notificationIntegration";

// Call function to add test notifications
testNotifications();
```

Or add this to any component for a test button:

```jsx
import { testNotifications } from "../utils/notificationIntegration";

<button onClick={testNotifications}>Test Notifications</button>;
```

## Configuration

### Environment Variables

**File:** `client/.env`

```env
# Weather API Configuration
VITE_WEATHER_API_KEY=cde2d569c501e043b0852a88081c7079

# API Base URL
VITE_API_BASE_URL=http://localhost:3001/api
```

### Weather API Setup

The system uses **OpenWeatherMap API** which is:

- Free tier available at https://openweathermap.org/api
- Requires latitude/longitude from user location
- Checks every 30 minutes to minimize API calls
- Gracefully fails if location not available

### User Location

The weather notifications require user location data. Update user in auth store:

```jsx
// In user data
user: {
  name: 'Farmer Name',
  location: {
    latitude: 12.9716,
    longitude: 77.5946,
  },
  // ... other fields
}
```

## Notification Categories

### Harvest Alerts

- **15 days before**: "Harvest Coming Soon" (medium priority)
- **3 days before**: "Urgent: Harvest in 3 Days" (high priority)
- **1 day before**: "Final Reminder: Harvest Tomorrow!" (critical priority)

### Weather Alerts

- **Heavy Rain**: Protect crops, ensure drainage
- **Strong Wind**: >20 km/h, secure equipment
- **Extreme Heat**: >40°C, increase irrigation
- **Frost**: <0°C, protect sensitive plants

## Priority Levels

- **Critical**: 🚨 Red background, requires immediate action
- **High**: ⚠️ Orange background, needs attention soon
- **Medium**: 🟡 Yellow background, informational
- **Low**: ℹ️ Blue background, FYI

## localStorage Keys

Notifications are stored in browser's localStorage:

```javascript
localStorage.getItem("notifications"); // Array of notification objects
```

Each notification object includes:

- `id`: Unique timestamp-based ID
- `title`: Alert title
- `description`: Detailed message
- `category`: 'harvest' or 'weather'
- `priority`: 'critical', 'high', 'medium', 'low'
- `icon`: Emoji icon
- `timestamp`: ISO date string
- `isRead`: Boolean flag
- Additional metadata (cropName, cropId, harvestDate, etc.)

## Advanced Features

### Sound Notifications

Enable/disable notification sounds:

```jsx
const { toggleSound, soundEnabled } = useNotificationStore();

<button onClick={toggleSound}>
  {soundEnabled ? "🔊 Sound On" : "🔇 Sound Off"}
</button>;
```

### Filter Notifications

```jsx
const { getFilteredNotifications } = useNotificationStore();

// Get only harvest notifications
const harvestNotifs = getFilteredNotifications("harvest");

// Get only weather notifications
const weatherNotifs = getFilteredNotifications("weather");
```

### Check for Duplicates

```jsx
const { isDuplicate } = useNotificationStore();

if (!isDuplicate('Harvest in 3 Days')) {
  addNotification({...});
}
```

## Database Integration (Optional)

To persist notifications to MongoDB instead of just localStorage:

### 1. Create Notification Model

**File:** `server/models/Notification.js`

```javascript
const notificationSchema = new Schema({
  farmerId: ObjectId,
  title: String,
  description: String,
  category: { type: String, enum: ["harvest", "weather"] },
  priority: { type: String, enum: ["critical", "high", "medium", "low"] },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  expiresAt: Date, // Auto-delete old notifications
});

module.exports = mongoose.model("Notification", notificationSchema);
```

### 2. Create API Routes

**File:** `server/routes/notifications.js`

```javascript
router.post("/", (req, res) => {
  // Save notification to DB
});

router.get("/", (req, res) => {
  // Get user's notifications
});

router.patch("/:id/read", (req, res) => {
  // Mark as read
});

router.delete("/:id", (req, res) => {
  // Delete notification
});
```

### 3. Update notificationStore

```javascript
// Sync with server when adding notifications
addNotification: async (notification) => {
  // Add to local state
  // POST to /api/notifications
};
```

## Styling & Customization

### Edit Colors

**File:** `client/src/App.css` - Update color variables:

```css
:root {
  --primary: #0d9488; /* Primary brand color */
  --primary-dark: #0f766e; /* Darker teal */
  --danger: #ef4444; /* Red for critical alerts */
  --accent: #f59e0b; /* Warm amber */
}
```

### Customize Panel Position

In `NotificationCenter.jsx`, change the panel positioning and animations:

```jsx
// Change from right to left side
<div className="fixed left-0 top-16 w-full max-w-md...">
```

### Adjust Check Intervals

In the hooks:

```javascript
// Change 30 minutes to 15 minutes
const interval = setInterval(fetchWeather, 15 * 60 * 1000);
```

## Troubleshooting

### Notifications Not Appearing

1. Check browser console for errors
2. Verify `VITE_WEATHER_API_KEY` is set in `.env`
3. Check localStorage: `localStorage.getItem('notifications')`
4. Ensure user has location data for weather alerts

### Weather Notifications Not Triggering

1. Verify user location is set in auth store
2. Check API key is valid at https://openweathermap.org
3. Check browser console for CORS or fetch errors
4. Weather API has rate limits - may take time between checks

### Sound Not Playing

1. Check browser audio permissions (may prompt user)
2. Some browsers require user gesture before audio play (click button first)
3. Verify `soundEnabled` is true in store

### Notifications Not Persisting

1. Check if localStorage is enabled
2. Check browser's storage limits not exceeded
3. Check if using private/incognito mode (localStorage cleared on close)
4. Look at browser DevTools > Application > Local Storage

## Performance Considerations

- Notifications limited to 50 per store (auto-purge oldest)
- Weather check every 30 minutes (not on every render)
- Harvest check once per day (can be optimized)
- Toast auto-dismisses after 5 seconds
- Duplicate check window is 1 hour

## Security Notes

⚠️ **Current Setup**

- API keys are in `.env` files (visible to frontend)
- This is acceptable for public APIs like OpenWeatherMap
- **Never** put sensitive keys (database, admin tokens, etc.) in frontend env

## Future Enhancements

- [ ] Notification preferences per user
- [ ] Email notifications for critical alerts
- [ ] SMS notifications (via Twilio)
- [ ] Push notifications (PWA)
- [ ] Notification scheduling (choose quiet hours)
- [ ] Custom notification rules
- [ ] Analytics dashboard for alerts
- [ ] Bulk notification export (CSV/PDF)
- [ ] Notification history search
- [ ] Multi-language support for messages

## Support & Issues

For issues or questions:

1. Check the console for error messages
2. Review this documentation
3. Check example integration in `notificationIntegration.js`
4. Test with mock data using `testNotifications()`

---

**Version:** 1.0.0  
**Last Updated:** 2024  
**Status:** Production Ready ✅
