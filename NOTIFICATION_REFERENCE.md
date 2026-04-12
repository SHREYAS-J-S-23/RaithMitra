# Notification System - Quick Reference Card

## 🎯 One-Line Test

```javascript
import("./utils/notificationIntegration.js").then((m) => m.testNotifications());
```

## 🔔 Bell Icon Location

**📍 Top-right navbar** (next to user profile)  
**🔴 Red badge** = unread count  
**➡️ Click to open** notification panel

---

## 📋 Notification Types

| Type        | Trigger                | Icon | Color  | Action                           |
| ----------- | ---------------------- | ---- | ------ | -------------------------------- |
| **Harvest** | Crop date approaching  | 🌾   | Yellow | Set harvest dates in CropManager |
| **Weather** | Alert from OpenWeather | 🌧️   | Orange | Set user location for alerts     |
| **Custom**  | Your code fires it     | 📢   | Blue   | Use `addNotification()`          |

---

## ⏰ Auto-Trigger Milestones

### Harvest Alerts (Automatic)

- **15 days before** → "Harvest Coming Soon" 🌾
- **3 days before** → "Urgent: Harvest in 3 Days" ⚠️
- **1 day before** → "Final Reminder!" 🚨

### Weather Alerts (Every 30 min)

- **Heavy Rain** → Protect crops 🌧️
- **Wind >20 km/h** → Secure equipment 💨
- **Heat >40°C** → Increase irrigation 🌡️
- **Frost <0°C** → Protect plants ❄️

---

## 📲 Panel Features

```
┌─────────────────────────────┐
│ Notifications          [×]  │
├─ All  Harvest  Weather ─┤  │
│                             │
│ 🌾 Harvest Coming Soon     │
│    Only 15 days left      │ ← Click to mark read ✓
│    5m ago          [✓][×]  │ ← Delete ×
│                             │
│ 🌧️ Heavy Rainfall Alert  │
│    Protect crops now      │ ← Priority: HIGH (orange)
│    2h ago          [✓][×]  │
│                             │
├─────────────────────────────┤
│ Mark All Read  │  Clear All │
└─────────────────────────────┘
```

---

## 💻 Code Usage

### Add Custom Notification (Any Component)

```jsx
import useNotificationStore from "../store/notificationStore";

const { addNotification, showToast } = useNotificationStore();

// Add notification
addNotification({
  title: "Action Complete",
  description: "Your update was successful.",
  category: "harvest",
  priority: "medium",
  icon: "✅",
});

// Show toast
showToast("Done! Check notifications.");
```

### Integrate Crop Harvest (In CropManager)

```jsx
import { integrateCropNotifications } from "../utils/notificationIntegration";

useEffect(() => {
  if (crops?.length) integrateCropNotifications(crops);
}, [crops]);
```

### Check/Clear localStorage

```javascript
// View notifications
localStorage.getItem("notifications");

// Clear all (if needed)
localStorage.setItem("notifications", "[]");
```

---

## 🎨 Priority Indicators

- 🚨 **Critical** = Red (go now!)
- ⚠️ **High** = Orange (soon)
- 🟡 **Medium** = Yellow (FYI)
- ℹ️ **Low** = Blue (info)

---

## 🔧 Configuration

### Weather API

**File:** `client/.env`

```env
VITE_WEATHER_API_KEY=cde2d569c501e043b0852a88081c7079
```

### Sound Toggle

```javascript
const { toggleSound, soundEnabled } = useNotificationStore();
toggleSound(); // Enable/disable beep
```

### Filter Notifications

```javascript
const { getFilteredNotifications } = useNotificationStore();

// Get specific type
const harvest = getFilteredNotifications("harvest");
const weather = getFilteredNotifications("weather");
```

---

## 📱 On Mobile

- ✅ Bell icon still visible
- ✅ Panel is touch-friendly
- ✅ Buttons are larger
- ✅ Full featured same as desktop

---

## 🐛 Quick Debug

### Notifications not showing?

```javascript
// Check store
import useNotificationStore from "./store/notificationStore.js";
const store = useNotificationStore.getState();
console.log("Notifications:", store.notifications);
console.log("Unread:", store.unreadCount);
```

### But localStorage empty?

```javascript
// Check for errors in console (F12)
// Try: localStorage.clear() then reload
// Try: Hard refresh (Ctrl+Shift+R)
```

### Weather API error?

```javascript
// Verify key works
fetch(
  "https://api.openweathermap.org/data/2.5/weather?lat=12.97&lon=77.59&appid=YOUR_KEY&units=metric",
)
  .then((r) => r.json())
  .then((d) => console.log(d));

// Check user location set
const { user } = useAuthStore.getState();
console.log(user?.location);
```

---

## 📚 Full Docs

| Document                           | Purpose                     |
| ---------------------------------- | --------------------------- |
| **NOTIFICATION_QUICK_START.md**    | How to test (you are here!) |
| **NOTIFICATION_SYSTEM.md**         | Complete technical docs     |
| **NOTIFICATION_IMPLEMENTATION.md** | What was built              |
| **NOTIFICATION_VERIFICATION.md**   | Verification checklist      |

---

## ✅ Verification Checklist

- [ ] Bell icon visible in navbar
- [ ] Click opens panel from right
- [ ] Test notifications appear
- [ ] Notifications survive refresh
- [ ] No console errors (F12)
- [ ] Filter tabs work
- [ ] Delete/mark read actions work

**All checked? System is LIVE! 🎉**

---

## 🎯 Common Tasks

| Need                | Code                                                              |
| ------------------- | ----------------------------------------------------------------- |
| Add notification    | `addNotification({title, description, category, priority, icon})` |
| Show toast          | `showToast('Message here')`                                       |
| Filter harvest only | `getFilteredNotifications('harvest')`                             |
| Toggle sound        | `toggleSound()`                                                   |
| Mark all read       | `markAllAsRead()`                                                 |
| Clear all           | `clearAll()`                                                      |

---

## 🚀 Fast Track

**Right Now:**

```javascript
// Open DevTools (F12) → Console → Paste:
import("./utils/notificationIntegration.js").then((m) => m.testNotifications());
// See 2 test notifications appear instantly!
```

**Today:**

- Add harvest dates to crops in CropManager
- System auto-generates reminders

**This Week:**

- Set user location for weather alerts
- Add notifications to other features

---

**Status:** ✅ Production Ready  
**Setup Time:** 0 minutes  
**Test Time:** 2 minutes  
**Deploy:** Ready now! 🌾
