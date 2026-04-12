# Vendor Requests System - Quick Start Guide

## ⚡ 5-Minute Setup

### Prerequisites

- Backend running on port 3001
- Frontend running on port 5173
- MongoDB connected

### Step 1: Verify Backend is Running

```bash
cd server
npm start
```

You should see: `MongoDB Connected: localhost` + `Server running on port 3001`

### Step 2: Verify Frontend is Running

```bash
cd client
npm run dev
```

You should see: `> Local: http://localhost:5173`

### Step 3: Check the Routes

In your browser, navigate to:

```
http://localhost:3001/api/vendor-requests
```

You should get:

```json
{
  "success": true,
  "data": [],
  "count": 0
}
```

## 🧪 Testing the System

### Test 1: Post a Vendor Request

Using `curl` in terminal:

```bash
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{
    "vendorName": "Ravi Traders",
    "cropName": "Tomato",
    "quantity": 100,
    "location": "Mysore, Karnataka",
    "phone": "9876543210",
    "unit": "qtl",
    "description": "Need fresh red tomatoes"
  }'
```

Expected response:

```json
{
  "success": true,
  "message": "Vendor request posted successfully",
  "data": {
    "_id": "...",
    "vendorName": "Ravi Traders",
    "cropName": "Tomato",
    "quantity": 100,
    ...
  }
}
```

### Test 2: Post Multiple Requests (Create Sample Data)

```bash
# Request 2
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"vendorName":"Agro Centre","cropName":"Rice","quantity":150,"location":"Mandya","phone":"9876543211","unit":"qtl"}'

# Request 3
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"vendorName":"Kisan Mart","cropName":"Onion","quantity":75,"location":"Belgaum","phone":"9876543212","unit":"qtl"}'
```

### Test 3: Fetch All Requests

```bash
curl http://localhost:3001/api/vendor-requests
```

### Test 4: Filter by Crop

```bash
curl "http://localhost:3001/api/vendor-requests?cropName=Tomato"
```

### Test 5: Filter by Location

```bash
curl "http://localhost:3001/api/vendor-requests?location=Mysore"
```

### Test 6: Get Unique Crops

```bash
curl http://localhost:3001/api/vendor-requests/crops/list
```

## 🌐 Testing in Browser (UI)

### Step 1: Open Marketplace

Navigate to: `http://localhost:5173/marketplace` or click Marketplace in nav

### Step 2: Click "Buy Requests" Tab

You should see the vendor requests page with:

- Post Request button
- Filter dropdowns (empty if no requests yet)
- Empty state message

### Step 3: Post a Request via UI

1. Click **"+ Post Request"**
2. Fill form:
   - Vendor Name: "MyCompany Traders"
   - Crop Name: "Tomato"
   - Quantity: "100"
   - Unit: "qtl"
   - Location: "Mysore, Karnataka"
   - Phone: "9876543210"
   - Description: "Quality tomatoes needed"

3. Click **"Post Request"**
4. You should see: "Request Posted Successfully! 🎉"
5. Form closes, list refreshes, your request appears

### Step 4: Test Filters

1. Post multiple requests with different crops/locations
2. Use dropdowns to filter
3. Request list should update in real-time

### Step 5: Test Contact Buttons

- **Call Button**: Should open native phone app (on mobile) or show tel link
- **WhatsApp Button**: Should open WhatsApp with pre-filled message

## 🧩 Component Integration

The system is **fully integrated** into your existing codebase:

✅ Uses your existing Tailwind CSS theme
✅ Uses your existing color scheme (emerald + blue)
✅ Uses your existing card design
✅ Uses your existing button styles
✅ Uses your existing icons (Lucide React)
✅ Uses your existing animations (Framer Motion)
✅ Responsive on mobile + desktop

## 📊 Database Schema

MongoDB collection: `vendorrequests`

```javascript
{
  _id: ObjectId,
  vendorName: String,
  cropName: String,
  quantity: Number,
  unit: String,
  location: String,
  phone: String,
  description: String,
  isActive: Boolean,
  createdAt: Date,
  expiresAt: Date,
  updatedAt: Date
}
```

## 🔗 API Endpoints Summary

| Method | Endpoint                              | Description                 |
| ------ | ------------------------------------- | --------------------------- |
| POST   | `/api/vendor-requests`                | Post new request            |
| GET    | `/api/vendor-requests`                | Get all requests            |
| GET    | `/api/vendor-requests/crops/list`     | Get crop filter options     |
| GET    | `/api/vendor-requests/locations/list` | Get location filter options |
| PUT    | `/api/vendor-requests/:id/deactivate` | Deactivate request          |
| DELETE | `/api/vendor-requests/:id`            | Delete request              |

## ✨ Example Workflow

### Vendor (Posting a Request)

1. Open Marketplace > Buy Requests tab
2. Click "Post Request"
3. Fill: "My Company needs 200 qtl of Rice from Punjab area"
4. Get phone calls from farmers within hours

### Farmer (Finding a Buyer)

1. Open Marketplace > Buy Requests tab
2. Filter: Rice + Punjab
3. See vendor's request card
4. Click WhatsApp to negotiate price
5. Arrange pickup/delivery

## 🎯 What's Included

- ✅ Backend API - production ready
- ✅ MongoDB schema - with TTL auto-deletion
- ✅ Frontend UI - matches your design
- ✅ Form validation - client + server side
- ✅ Error handling - graceful fallbacks
- ✅ Pagination - 6 items per page
- ✅ Filtering - by crop and location
- ✅ Loading states - spinner feedback
- ✅ Phone/WhatsApp integration
- ✅ Time ago display - "posted 5 minutes ago"

## 🚀 Next Steps

1. Test the system thoroughly
2. Post sample data for testing
3. Get farmers to search and contact vendors
4. Monitor for bugs/issues
5. Scale with more vendors

## 📞 Support

All endpoints include error handling and validation. Check browser console and server logs for debugging.

**Test Status**: ✅ Ready for Production
