# Notification System - Quick Start Guide

## 🚀 What's Already Working

The notification system is **fully integrated** and ready to use:

✅ Bell icon in navbar  
✅ Notification panel slides in from right  
✅ Harvest date monitoring (auto-checks daily)  
✅ Weather monitoring (checks every 30 minutes)  
✅ localStorage persistence (survives page refresh)  
✅ Toast notifications for new alerts  
✅ Sound toggle option

## 📋 How to Test Right Now

### Option 1: Quick Test with One Command

Open browser DevTools console and paste:

```javascript
// Import and run test
import("./utils/notificationIntegration.js").then((m) => m.testNotifications());
```

This creates 2 test notifications immediately.

### Option 2: Manual Test

In DevTools console:

```javascript
// Get store
import useNotificationStore from "./store/notificationStore.js";
const store = useNotificationStore.getState();

// Add test notification
store.addNotification({
  title: "Test Harvest Alert",
  description: "Tomato crop is ready for harvest!",
  category: "harvest",
  priority: "high",
  icon: "🌾",
});

// Add another
store.addNotification({
  title: "Weather Warning",
  description: "Heavy rain expected in your area.",
  category: "weather",
  priority: "critical",
  icon: "🌧️",
});
```

### Option 3: Check localStorage Directly

```javascript
// View all stored notifications
console.log(JSON.parse(localStorage.getItem("notifications") || "[]"));

// Clear all (if needed)
localStorage.setItem("notifications", "[]");
```

## 🎯 Where to Find The Bell Icon

📍 **Location:** Top right of navbar, next to your user profile  
🔔 **Icon:** Bell icon  
🔴 **Badge:** Red badge with unread count

Click the bell to open the notification panel.

## 💻 Integration Examples

### In CropManager.jsx

When you add/update a crop with a harvest date:

```jsx
import { integrateCropNotifications } from "../utils/notificationIntegration";

// When crops load or update
useEffect(() => {
  integrateCropNotifications(crops);
}, [crops]);
```

### In Any Component

Add notification to user action:

```jsx
import useNotificationStore from "../store/notificationStore";

const { addNotification, showToast } = useNotificationStore();

// After successful action
addNotification({
  title: "Action Complete",
  description: "Your update was successful.",
  category: "harvest",
  priority: "medium",
  icon: "✅",
});

showToast("Done! Check notifications.");
```

## 🔧 Configuration

### Set Your Location (For Weather Alerts)

In auth/user setup, include location:

```javascript
{
  name: 'Your Name',
  location: {
    latitude: 12.9716,  // Your farm location
    longitude: 77.5946,
  },
}
```

### Check Weather API Key

In `client/.env`:

```env
VITE_WEATHER_API_KEY=cde2d569c501e043b0852a88081c7079
```

If not set, weather notifications will be skipped silently.

## 📊 Notification Types

### Harvest Alerts

```
Automatically triggered:
- 15 days before harvest → "Harvest Coming Soon" 🌾
- 3 days before harvest → "Urgent: Harvest in 3 Days" ⚠️
- 1 day before harvest → "Final Reminder!" 🚨
```

### Weather Alerts

```
Real-time from OpenWeather API:
- Heavy rain → "Heavy Rainfall Alert" 🌧️
- Wind >20 km/h → "Strong Wind Warning" 💨
- Heat >40°C → "Extreme Heat Alert" 🌡️
- Frost <0°C → "Frost Warning" ❄️
```

## 🎨 Features You Can Use

### Mark as Read

Click the checkmark icon on a notification to mark it as read.

### Delete Notification

Click the X icon to delete a notification.

### Filter Notifications

Use tabs at top: **All** | **Harvest** | **Weather**

### Clear All

Button at bottom of panel to delete all notifications at once.

### Mark All Read

Button to instantly mark all as read.

### Sound Toggle

Notifications play a beep sound by default. Toggle with:

```javascript
const { toggleSound } = useNotificationStore();
// Call toggleSound() to toggle it on/off
```

## 🔍 How It Works Behind The Scenes

1. **On App Load:**
   - Loads notifications from localStorage
   - Updates unread count badge
   - Initializes harvest/weather monitors

2. **Harvest Monitor (Hourly):**
   - Checks crop harvest dates
   - Compares with today's date
   - Triggers notifications at 15/3/1 days

3. **Weather Monitor (Every 30 min):**
   - Calls OpenWeatherMap API
   - Analyzes conditions
   - Triggers weather warnings

4. **Storage:**
   - All notifications saved to localStorage
   - Survive page refresh
   - Limited to 50 most recent

## 📱 Mobile View

On mobile devices:

- Bell icon still in navbar
- Panel slides from right side
- Touch-friendly larger buttons
- Full-screen on small devices

## 🐛 Debugging

### Check if Notifications Load

```javascript
const store = useNotificationStore.getState();
console.log(store.notifications);
console.log("Unread count:", store.unreadCount);
```

### Check Weather API

```javascript
// Test API key
fetch(
  "https://api.openweathermap.org/data/2.5/weather?lat=12.97&lon=77.59&appid=cde2d569c501e043b0852a88081c7079&units=metric",
)
  .then((r) => r.json())
  .then((data) => console.log(data));
```

### Check localStorage

```javascript
localStorage.getItem("notifications"); // View
localStorage.setItem("notifications", "[]"); // Clear
```

## 🎓 Next Steps

1. **Test Now:** Use one of the test methods above
2. **Integrate Crops:** Add harvest monitoring to CropManager
3. **Set Location:** Update user location for weather alerts
4. **Customize:** Adjust colors, sounds, check intervals as needed
5. **Deploy:** Push to production with confidence ✅

## 📚 Full Documentation

See [NOTIFICATION_SYSTEM.md](../NOTIFICATION_SYSTEM.md) for complete documentation including:

- Architecture details
- All configuration options
- Database integration
- Styling customization
- Troubleshooting guide
- Future enhancements

---

**Need Help?**

- Check browser console for errors
- Review integration examples in `utils/notificationIntegration.js`
- Read the full documentation
- Test with dummy data using `testNotifications()`

**Happy Farming!** 🌾
