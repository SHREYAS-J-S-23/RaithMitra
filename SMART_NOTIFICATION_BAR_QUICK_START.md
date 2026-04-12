# Smart Notification Bar - Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### Step 1: Verify Environment Variables ✅

Make sure your `.env` file in the server has:

```env
VITE_WEATHER_API_KEY=your_openweather_api_key
MONGODB_URI=your_mongodb_connection_string
```

And client `.env`:

```env
VITE_WEATHER_API_KEY=your_openweather_api_key
VITE_API_URL=http://localhost:3001/api
```

### Step 2: Database Setup ✅

The Notification model will be automatically created when the server starts. No manual migration needed.

### Step 3: Test the Feature ✅

1. **Start your server and client**

   ```bash
   npm run dev    # client folder
   npm run dev    # server folder
   ```

2. **Login to your app**

3. **Look for the notification bell icon** in the top-right navbar

4. **Create a crop with harvest date** if you don't have one
   - Go to Crops page
   - Create a new crop with "expectedHarvestDate" set to 15 days from now
   - Wait a moment... you'll see a harvest notification in the panel!

5. **Check weather notifications**
   - Simply wait or reload (weather checks run every 30 minutes)
   - If your location has extreme weather forecast, you'll see alerts

### Step 4: Test All Features ✅

**In the Notification Panel:**

- 🔔 Click the bell icon to open/close
- 🔍 Use search bar to find notifications
- 🏷️ Use category filters (All, Harvest, Weather)
- ✓ Click "Mark All Read" or mark individual ones
- 📌 Pin important notifications
- 🗑️ Delete notifications
- ❌ Clear all with one click

## 🎯 Common Tasks

### Enable Sound Alerts

```javascript
// In any component
import useNotificationStore from "./store/notificationStore";

const { toggleSound, soundEnabled } = useNotificationStore();

<button onClick={toggleSound}>
  {soundEnabled ? "Mute Sounds" : "Enable Sounds"}
</button>;
```

### Manually Add a Notification

```javascript
import useNotificationStore from "./store/notificationStore";

const { addNotification } = useNotificationStore();

addNotification({
  title: "Manual Alert",
  description: "This is a test notification",
  category: "general",
  priority: "high",
  icon: "🎯",
});
```

### Check Unread Count

```javascript
import useNotificationStore from "./store/notificationStore";

const { unreadCount } = useNotificationStore();

console.log(`You have ${unreadCount} unread notifications`);
```

### Save Notifications to Backend (Optional)

```javascript
import useNotificationSync from "./hooks/useNotificationSync";

// In your component
const { syncToBackend } = useNotificationSync();

// Use the provided syncToBackend function
syncToBackend(notificationObject);
```

## 🌾 Harvest Alert Examples

Your crops will automatically trigger alerts:

**Crop planted on Jan 1, expected harvest Mar 20:**

- Mar 5: "Harvest is coming soon! Only 15 days left."
- Mar 17: "Urgent: Harvest starts in 3 days. Prepare resources."
- Mar 19: "Final Reminder: Harvest is tomorrow!"
- Mar 20: "Today is harvest day! Start harvesting operations."

## 🌤️ Weather Alert Examples

Depending on forecast:

**If rain expected in forecast:**

- Alert: "Rain expected soon. Plan irrigation and field work carefully."

**If heavy rainfall + high humidity:**

- Alert: "Heavy rainfall expected! Protect crops immediately..."

**If wind > 20 km/h:**

- Alert: "Strong winds incoming (25 km/h). Secure plants and equipment."

**If temperature > 40°C:**

- Alert: "Extreme heat expected (42°C). Increase irrigation frequency..."

**If thunder/storm in forecast:**

- Alert: "Storm forecast detected! Take safety precautions immediately."

## 📊 View Notification Stats

Check browser DevTools Console to see notification logs:

```
[Harvest Notification] Harvest Coming Soon for Rice
[Weather Notification] Heavy Rainfall Alert
[Notification] Loaded 5 notifications from backend
```

## 🔧 Adjust Frequencies

Want to check more/less frequently?

**Edit harvest check interval** (default: 60 minutes):

```javascript
// useHarvestNotifications.js
const interval = setInterval(checkHarvestDates, 30 * 60 * 1000); // Change to 30 min
```

**Edit weather check interval** (default: 30 minutes):

```javascript
// useWeatherNotifications.js
const interval = setInterval(fetchWeatherForecast, 15 * 60 * 1000); // Change to 15 min
```

## ⚙️ API Endpoints Ready

All backend endpoints are available:

```
GET    /api/notifications              - Get all notifications
POST   /api/notifications              - Create notification
PUT    /api/notifications/:id/read     - Mark as read
PUT    /api/notifications/mark-all-read - Mark all as read
PUT    /api/notifications/:id/pin      - Toggle pin
DELETE /api/notifications/:id          - Delete notification
DELETE /api/notifications              - Clear all
```

## 🎨 Components Used

```javascript
// Main notification panel - already in navbar
<NotificationCenter />

// Toast popup for new alerts - already in App.jsx
<NotificationToast />

// These work automatically:
- useHarvestNotifications()    // Triggers harvest alerts
- useWeatherNotifications()    // Triggers weather alerts
- useNotificationSync()        // Syncs with backend (optional)
```

## 📝 What's Included

✅ **Backend**

- Notification model for MongoDB
- Complete REST API with 7 endpoints
- Authentication & farmer filtering
- Auto-expiring notifications (TTL)

✅ **Frontend**

- Beautiful glassmorphism notification panel
- Smart harvest alert generation
- Advanced weather forecast analysis
- Real-time updates every 30 minutes
- Search, filter, pin, mark read features
- Toast notifications
- localStorage caching
- Zustand state management

✅ **Integration**

- Works with existing crops system
- Works with existing user location
- Seamless navbar integration
- No breaking changes to current code
- Maintains your design system

## 🎯 Next Steps (Optional)

1. **Customize colors** - Edit category colors in NotificationCenter.jsx
2. **Add email alerts** - Integrate email service for critical notifications
3. **Add SMS alerts** - Send harvest reminders via SMS
4. **User preferences** - Let farmers choose which alerts to receive
5. **Notification dashboard** - Create a dedicated notifications page

## 💡 Tips

- **Harvest alerts refresh hourly** - Create crops with dates to see them in action
- **Weather alerts update every 30 minutes** - Check back after 30 min for updates
- **Toast popups are automatic** - No configuration needed
- **Notifications persist** - localStorage keeps them even after refresh
- **Backend sync is optional** - Works fine with just localStorage if you prefer

## 🆘 Need Help?

Check `SMART_NOTIFICATION_BAR.md` for detailed documentation covering:

- Complete feature overview
- How the system works internally
- Database schema
- API reference
- Customization guide
- Performance optimizations
- Troubleshooting

---

**You're all set!** Your notification system is ready to keep your farmers informed! 🌾📱
