# Farmer Marketplace - Vendor Buy Request System

## 🎯 Overview

The Farmer Marketplace now includes a complete **Vendor Buy Request System** where vendors can post crop buying requirements and farmers can directly contact them via phone or WhatsApp.

## 📦 What's Installed

### Backend

- ✅ MongoDB model: `VendorRequest`
- ✅ Express routes: `/api/vendor-requests`
- ✅ Full CRUD operations with validation
- ✅ Automatic TTL expiration (30 days)
- ✅ Filter support by crop name and location

### Frontend

- ✅ New "Buy Requests" tab in Marketplace
- ✅ Form to post vendor requests
- ✅ Dynamic filters for searching
- ✅ Real-time pagination
- ✅ Phone and WhatsApp contact buttons
- ✅ Loading states and error handling
- ✅ Success notifications

## 🚀 Quick Start

### 1. Start the Backend

```bash
cd server
npm start
# API will run on http://localhost:3001/api
```

### 2. Start the Frontend

```bash
cd client
npm run dev
# App will run on http://localhost:5173
```

### 3. Navigate to Marketplace

- Go to `/marketplace` or click Marketplace in navigation
- Click the **"Buy Requests"** tab

## 💻 How to Use

### For Vendors (Posting Requests)

1. Click **"+ Post Request"** button
2. Fill in the form:
   - **Vendor Name**: Your company name
   - **Crop Name**: What you want to buy (e.g., Tomato, Rice)
   - **Quantity**: How much (e.g., 100)
   - **Unit**: qtl, kg, ton, or bags
   - **Location**: Where you're located (e.g., Mysore, Karnataka)
   - **Phone**: 10-digit Indian phone number
   - **Description** (optional): Special requirements

3. Click **"Post Request"**
4. Success notification appears - request is live!

### For Farmers (Finding Requests)

1. View all vendor requests in grid layout
2. **Filter** by:
   - Crop Name (Tomato, Rice, etc.)
   - Location (Mysore, Bengaluru, etc.)
3. Click **"Call"** to call vendor directly
4. Click **"WhatsApp"** to message vendor

## 🔄 API Endpoints

### POST /api/vendor-requests

**Create a new vendor request**

```json
{
  "vendorName": "Ravi Traders",
  "cropName": "Tomato",
  "quantity": 100,
  "unit": "qtl",
  "location": "Mysore",
  "phone": "9876543210",
  "description": "Need fresh tomatoes"
}
```

### GET /api/vendor-requests

**Fetch all vendor requests**

```
Query Params:
- cropName: Filter by crop (optional)
- location: Filter by location (optional)
- sortBy: 'newest' or 'oldest' (default: newest)

Response:
{
  "success": true,
  "data": [{...}, {...}],
  "count": 15
}
```

### GET /api/vendor-requests/crops/list

**Get all unique crop names for filtering**

### GET /api/vendor-requests/locations/list

**Get all unique locations for filtering**

### PUT /api/vendor-requests/:id/deactivate

**Deactivate a request (mark as inactive)**

### DELETE /api/vendor-requests/:id

**Delete a vendor request**

## 🎨 UI Features

### Design System

- Matches existing marketplace theme
- Emerald green + Blue accent colors
- Tailwind CSS with rounded-2xl cards
- Framer-motion smooth animations
- Lucide React icons
- Mobile responsive

### Components

- **Filter Panel**: Crop name + Location dropdowns
- **Form Modal**: Smooth slide-in animation
- **Card Grid**: 2-column on desktop, 1 on mobile
- **Pagination**: Smart load more with page numbers
- **Status Messages**: Error/success notifications
- **Loading States**: Spinner while fetching

## 📊 Data Stored

Each vendor request includes:

```javascript
{
  _id: ObjectId,
  vendorName: String,
  cropName: String,
  quantity: Number,
  unit: String ('qtl', 'kg', 'ton', 'bags'),
  location: String,
  phone: String (10 digits),
  description: String (optional),
  isActive: Boolean (default: true),
  createdAt: Date,
  expiresAt: Date (30 days from creation, auto-deleted by TTL),
  updatedAt: Date
}
```

## 🔍 Search & Filter

### Real-time Filtering

- **Crop Name**: Case-insensitive search
- **Location**: Dropdown with all available locations
- **Auto-populate**: Dropdowns load from database

### Pagination

- 6 items per page
- Previous/Next buttons
- Direct page number selection
- Auto-resets on filter change

## 📱 Contact Methods

### Call Button

Opens native phone dialer

```
tel:9876543210
```

### WhatsApp Button

Opens WhatsApp with pre-filled message

```
https://wa.me/919876543210?text=Hello, I have Tomato to sell
```

## ✅ Form Validation

- **Vendor Name**: Required, max 100 chars
- **Crop Name**: Required, max 50 chars
- **Quantity**: Required, must be > 0
- **Location**: Required, max 100 chars
- **Phone**: Required, exactly 10 digits
- **Description**: Optional, max 500 chars

## 🛡️ Data Expiration

- Requests auto-expire after 30 days
- TTL index on MongoDB handles deletion
- Keeps marketplace fresh with recent requests only

## 🚀 Future Enhancements

- Email notifications to vendors when farmers message
- Request renewal (extend 30-day expiry)
- Vendor rating/review system
- Bulk order management
- Payment integration
- Request status tracking
- Vendor dashboard for managing requests

## 🐛 Troubleshooting

### "Failed to fetch vendor requests"

- Check backend is running on port 3001
- Verify CORS is enabled
- Check browser console for errors

### "Phone number must be 10 digits"

- Remove spaces and special characters
- Indian numbers should have exactly 10 digits

### "No vendor requests found"

- Backend database might be empty
- Try posting a test request first
- Check filters - they might be too restrictive

### Requests not appearing

- Refresh the page
- Click "Refresh" button in filters
- Check MongoDB connection in server logs

## 📝 Files Created/Modified

### Backend

- `server/models/VendorRequest.js` - MongoDB schema
- `server/routes/vendorRequests.js` - API endpoints
- `server/server.js` - Route registration

### Frontend

- `client/src/pages/Marketplace.jsx` - Enhanced with Buy Requests tab

## 💡 Tips for Farmers

1. **Search smart**: Filter by your crop + nearest location
2. **Contact immediately**: Vendors appreciate quick responses
3. **Use WhatsApp**: Gets faster replies than calls
4. **Check description**: Read vendor's special requirements
5. **Recent requests**: Newer posts are at the top

## 💡 Tips for Vendors

1. **Be specific**: Clear crop name helps farmers find you
2. **Set realistic quantity**: Based on your actual needs
3. **Use description**: Mention quality, price range, or deadlines
4. **Answer quickly**: Fast responses lead to more deals
5. **Refresh often**: Keep your request visible at the top

---

**Version**: 1.0.0  
**Last Updated**: April 2026  
**Status**: Production Ready ✅
