# RayTamitra - AI-Powered Farm Management Platform

RayTamitra is a comprehensive digital platform designed for Indian farmers, featuring an AI voice assistant (Timmanna), crop management, disease detection, and financial tracking.

## 🏗️ Architecture

The project consists of three main components:
1.  **Client**: React.js frontend (Vite + Tailwind CSS).
2.  **Server**: Node.js/Express backend (MongoDB + Gemini AI).
3.  **ML Service**: Python FastAPI service (Disease detection, Crop recommendation, etc.).

---

## 🚀 Prerequisites

Before you begin, ensure you have the following installed:
-   **Node.js** (v16 or higher)
-   **Python** (v3.9 or higher)
-   **MongoDB** (Local or Atlas connection string)
-   **Google Gemini API Key** (for the chatbot)

---

## 🛠️ Setup & Installation

### 1. Backend Server (Node.js)

```bash
cd server
npm install
```

**Configuration:**
The `server/.env` file has been created. You **MUST** update it with your real keys:

```bash
# Edit server/.env
GEMINI_API_KEY=your_google_gemini_key_here
MONGODB_URI=mongodb://localhost:27017/raytamitra  # Or your Atlas URI
CLOUDINARY_*=... # Optional, for image uploads
```

### 2. Frontend Client (React)

```bash
cd client
npm install
```

**Configuration:**
The `client/.env` is already configured to point to localhost.
```bash
VITE_API_URL=http://localhost:3001/api
```

### 3. ML Service (Python)

```bash
cd ml_service
# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

**Configuration:**
The `ml_service/.env` file has been created.
```bash
# Edit ml_service/.env if you want to use NASA Power API features
EARTHDATA_USERNAME=...
EARTHDATA_PASSWORD=...
```

---

## ▶️ Running the Application

You need to run all three services simultaneously. Open **three separate terminal windows**:

**Terminal 1: ML Service**
```bash
cd ml_service
# Activate venv
source .venv/bin/activate
python main.py
# Runs on http://localhost:8000
```

**Terminal 2: Backend Server**
```bash
cd server
npm start
# Runs on http://localhost:3001
```

**Terminal 3: Frontend Client**
```bash
cd client
npm run dev
# Runs on http://localhost:5173
```

---

## 📱 Features

1.  **Timmanna Chatbot**: Click the microphone icon to speak to the AI assistant in Kannada or English.
2.  **Disease Detection**: Upload a leaf image to detect diseases (currently uses mock data if model not loaded).
3.  **Crop Manager**: Track your crops and expenses.
4.  **Irrigation Planner**: Get AI-driven advice on when to water your crops based on NASA weather data.

## 🔑 API Keys Required

To get full functionality:
1.  **Google Gemini**: Get key from [Google AI Studio](https://aistudio.google.com/).
2.  **NASA Earthdata**: Register at [Earthdata Login](https://urs.earthdata.nasa.gov/).
