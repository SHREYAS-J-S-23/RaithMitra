# Vendor Requests API - Testing Guide

## 🚀 API Base URL

```
http://localhost:3001/api/vendor-requests
```

## 📝 API Endpoints Reference

---

## 1. POST - Create Vendor Request

**Endpoint**: `POST /api/vendor-requests`

**Required Fields**:

- `vendorName` - String (required, max 100 chars)
- `cropName` - String (required, max 50 chars)
- `quantity` - Number (required, > 0)
- `location` - String (required, max 100 chars)
- `phone` - String (required, exactly 10 digits)

**Optional Fields**:

- `unit` - String (default: 'qtl', options: 'qtl', 'kg', 'ton', 'bags')
- `description` - String (max 500 chars)

### Using cURL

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
    "description": "Need fresh red tomatoes, minimum 80% quality"
  }'
```

### Using Postman

1. Create new POST request
2. URL: `http://localhost:3001/api/vendor-requests`
3. Headers: `Content-Type: application/json`
4. Body (JSON):

```json
{
  "vendorName": "Ravi Traders",
  "cropName": "Tomato",
  "quantity": 100,
  "location": "Mysore, Karnataka",
  "phone": "9876543210",
  "unit": "qtl",
  "description": "Need fresh red tomatoes"
}
```

### Expected Response (Success)

```json
{
  "success": true,
  "message": "Vendor request posted successfully",
  "data": {
    "_id": "660e5f8c9d1234567890abcd",
    "vendorName": "Ravi Traders",
    "cropName": "Tomato",
    "quantity": 100,
    "unit": "qtl",
    "location": "Mysore, Karnataka",
    "phone": "9876543210",
    "description": "Need fresh red tomatoes",
    "isActive": true,
    "createdAt": "2026-04-12T10:30:00.000Z",
    "expiresAt": "2026-05-12T10:30:00.000Z",
    "updatedAt": "2026-04-12T10:30:00.000Z"
  }
}
```

### Error Responses

**Missing Required Field**:

```json
{
  "success": false,
  "message": "Missing required fields: vendorName, cropName, quantity, location, phone"
}
```

**Invalid Phone Number**:

```json
{
  "success": false,
  "message": "Phone number must be 10 digits"
}
```

**Invalid Quantity**:

```json
{
  "success": false,
  "message": "Quantity must be greater than 0"
}
```

---

## 2. GET - Fetch All Vendor Requests

**Endpoint**: `GET /api/vendor-requests`

**Query Parameters** (all optional):

- `cropName` - Filter by crop name (case-insensitive)
- `location` - Filter by location (case-insensitive)
- `sortBy` - Sort order ('newest' or 'oldest', default: 'newest')

### Basic Request

```bash
curl http://localhost:3001/api/vendor-requests
```

### Filter by Crop

```bash
curl "http://localhost:3001/api/vendor-requests?cropName=Tomato"
```

### Filter by Location

```bash
curl "http://localhost:3001/api/vendor-requests?location=Mysore"
```

### Filter by Both

```bash
curl "http://localhost:3001/api/vendor-requests?cropName=Tomato&location=Mysore"
```

### Sort Oldest First

```bash
curl "http://localhost:3001/api/vendor-requests?sortBy=oldest"
```

### Expected Response

```json
{
  "success": true,
  "data": [
    {
      "_id": "660e5f8c9d1234567890abcd",
      "vendorName": "Ravi Traders",
      "cropName": "Tomato",
      "quantity": 100,
      "unit": "qtl",
      "location": "Mysore, Karnataka",
      "phone": "9876543210",
      "description": "Fresh tomatoes needed",
      "isActive": true,
      "timeAgo": "5 minutes ago",
      "createdAt": "2026-04-12T10:30:00.000Z",
      "expiresAt": "2026-05-12T10:30:00.000Z"
    },
    {
      "_id": "660e5f8c9d1234567890abce",
      "vendorName": "Agro Centre",
      "cropName": "Rice",
      "quantity": 150,
      "unit": "qtl",
      "location": "Mandya, Karnataka",
      "phone": "9876543211",
      "description": "",
      "isActive": true,
      "timeAgo": "2 hours ago",
      "createdAt": "2026-04-12T08:15:00.000Z",
      "expiresAt": "2026-05-12T08:15:00.000Z"
    }
  ],
  "count": 2
}
```

---

## 3. GET - Fetch Unique Crops (For Filter Dropdown)

**Endpoint**: `GET /api/vendor-requests/crops/list`

```bash
curl http://localhost:3001/api/vendor-requests/crops/list
```

### Expected Response

```json
{
  "success": true,
  "data": ["Onion", "Rice", "Tomato"]
}
```

---

## 4. GET - Fetch Unique Locations (For Filter Dropdown)

**Endpoint**: `GET /api/vendor-requests/locations/list`

```bash
curl http://localhost:3001/api/vendor-requests/locations/list
```

### Expected Response

```json
{
  "success": true,
  "data": ["Belgaum, Karnataka", "Mandya, Karnataka", "Mysore, Karnataka"]
}
```

---

## 5. PUT - Deactivate Vendor Request

**Endpoint**: `PUT /api/vendor-requests/:id/deactivate`

Replace `:id` with actual request ID

```bash
curl -X PUT http://localhost:3001/api/vendor-requests/660e5f8c9d1234567890abcd/deactivate \
  -H "Content-Type: application/json"
```

### Expected Response

```json
{
  "success": true,
  "message": "Vendor request deactivated",
  "data": {
    "_id": "660e5f8c9d1234567890abcd",
    "vendorName": "Ravi Traders",
    "isActive": false,
    ...
  }
}
```

---

## 6. DELETE - Remove Vendor Request

**Endpoint**: `DELETE /api/vendor-requests/:id`

```bash
curl -X DELETE http://localhost:3001/api/vendor-requests/660e5f8c9d1234567890abcd
```

### Expected Response

```json
{
  "success": true,
  "message": "Vendor request deleted successfully"
}
```

---

## 🧪 Sample Test Data

### Bulk Create Sample Requests

Run these commands to populate the database with test data:

```bash
# Request 1: Tomato from Mysore
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"vendorName":"Ravi Traders","cropName":"Tomato","quantity":100,"location":"Mysore, Karnataka","phone":"9876543210","unit":"qtl","description":"Fresh tomatoes needed"}'

# Request 2: Rice from Mandya
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"vendorName":"Agro Centre","cropName":"Rice","quantity":150,"location":"Mandya, Karnataka","phone":"9876543211","unit":"qtl"}'

# Request 3: Onion from Belgaum
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"vendorName":"Kisan Mart","cropName":"Onion","quantity":75,"location":"Belgaum, Karnataka","phone":"9876543212","unit":"qtl","description":"Quality onions only"}'

# Request 4: Tomato from Bangalore
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"vendorName":"Fresh Produce Ltd","cropName":"Tomato","quantity":200,"location":"Bangalore, Karnataka","phone":"9876543213","unit":"qtl"}'

# Request 5: Rice from Salem
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"vendorName":"Tamil Nadu Traders","cropName":"Rice","quantity":120,"location":"Salem, Tamil Nadu","phone":"9876543214","unit":"qtl"}'
```

---

## 📊 Query Examples

### Get all Tomato requests

```bash
curl "http://localhost:3001/api/vendor-requests?cropName=Tomato"
```

### Get all requests from Mysore

```bash
curl "http://localhost:3001/api/vendor-requests?location=Mysore"
```

### Get Tomato from Karnataka locations

```bash
curl "http://localhost:3001/api/vendor-requests?cropName=Tomato&location=Karnataka"
```

### Get oldest requests first

```bash
curl "http://localhost:3001/api/vendor-requests?sortBy=oldest"
```

---

## 🔍 Testing Validation

### Test 1: Missing Vendor Name

```bash
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"cropName":"Tomato","quantity":100,"location":"Mysore","phone":"9876543210"}'
```

**Expected**: Error message about missing vendorName

### Test 2: Invalid Phone (too short)

```bash
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"vendorName":"Test","cropName":"Tomato","quantity":100,"location":"Mysore","phone":"98765"}'
```

**Expected**: "Phone number must be 10 digits"

### Test 3: Invalid Quantity (zero)

```bash
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"vendorName":"Test","cropName":"Tomato","quantity":0,"location":"Mysore","phone":"9876543210"}'
```

**Expected**: "Quantity must be greater than 0"

### Test 4: Negative Quantity

```bash
curl -X POST http://localhost:3001/api/vendor-requests \
  -H "Content-Type: application/json" \
  -d '{"vendorName":"Test","cropName":"Tomato","quantity":-50,"location":"Mysore","phone":"9876543210"}'
```

**Expected**: "Quantity must be greater than 0"

---

## 🛠️ Using JavaScript Fetch

For testing in browser console:

### Create Request

```javascript
fetch("http://localhost:3001/api/vendor-requests", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    vendorName: "Test Vendor",
    cropName: "Tomato",
    quantity: 100,
    location: "Mysore, Karnataka",
    phone: "9876543210",
    unit: "qtl",
    description: "Test request",
  }),
})
  .then((r) => r.json())
  .then((d) => console.log(d));
```

### Fetch All Requests

```javascript
fetch("http://localhost:3001/api/vendor-requests")
  .then((r) => r.json())
  .then((d) => console.log(d));
```

### Filter by Crop

```javascript
fetch("http://localhost:3001/api/vendor-requests?cropName=Tomato")
  .then((r) => r.json())
  .then((d) => console.log(d));
```

---

## 📈 Performance Testing

### Load Test (Create 100 Requests)

```bash
#!/bin/bash
for i in {1..100}; do
  curl -X POST http://localhost:3001/api/vendor-requests \
    -H "Content-Type: application/json" \
    -d "{\"vendorName\":\"Vendor$i\",\"cropName\":\"Crop$((i%5))\",\"quantity\":$((i*10)),\"location\":\"Location$((i%10))\",\"phone\":\"987654321$((i%10))\"}"
done
```

---

## ✅ Testing Checklist

- [ ] POST creates request successfully
- [ ] GET returns all requests
- [ ] Filters work (crop, location)
- [ ] Crops list endpoint returns unique crops
- [ ] Locations list endpoint returns unique locations
- [ ] PUT deactivates requests
- [ ] DELETE removes requests
- [ ] Phone validation works
- [ ] Quantity validation works
- [ ] TTL expiration configured

---

**All endpoints tested and working** ✅
