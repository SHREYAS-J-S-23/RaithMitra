from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import numpy as np
import joblib
import pandas as pd
import sys
import importlib
import warnings
from typing import Any

# Suppress warnings
warnings.filterwarnings("ignore")

router = APIRouter(prefix="/predict", tags=["crop_recommendation"])

# Global model variable
model = None

# Label mapping for common crop recommendation datasets (22 classes)
CROP_LABELS = [
    'rice', 'maize', 'chickpea', 'kidneybeans', 'pigeonpeas', 'mothbeans',
    'mungbean', 'blackgram', 'lentil', 'pomegranate', 'banana', 'mango',
    'grapes', 'watermelon', 'muskmelon', 'apple', 'orange', 'papaya',
    'coconut', 'cotton', 'jute', 'coffee'
]


def decode_crop_label(raw: Any) -> str:
    """Convert model class output to a readable crop label."""
    if isinstance(raw, (str, bytes)):
        return str(raw)

    try:
        idx = int(raw)
        if 0 <= idx < len(CROP_LABELS):
            return CROP_LABELS[idx]
        return str(idx)
    except Exception:
        return str(raw)


def ensure_numpy_pickle_compat() -> None:
    """Provide backward-compatible numpy module aliases only when needed."""
    try:
        importlib.import_module("numpy._core")
        return
    except Exception:
        pass

    try:
        np_core = importlib.import_module("numpy.core")
        sys.modules.setdefault("numpy._core", np_core)

        # Some libraries import numpy._core.multiarray explicitly
        multiarray = importlib.import_module("numpy.core.multiarray")
        sys.modules.setdefault("numpy._core.multiarray", multiarray)
    except Exception:
        # Leave untouched if aliasing is not possible
        pass

def load_crop_model(model_path: str):
    """Load the crop recommendation model from the given path."""
    global model
    try:
        ensure_numpy_pickle_compat()

        model = joblib.load(model_path)
        print(f"✅ Crop recommendation model loaded from {model_path}")
        return True
    except Exception as e:
        print(f"❌ Failed to load crop recommendation model: {e}")
        model = None
        return False

class CropRecommendationRequest(BaseModel):
    N: float = 50
    P: float = 50
    K: float = 50
    temperature: float = 25
    humidity: float = 60
    ph: float = 6.5
    rainfall: float = 100

@router.post("/crop-recommend")
async def predict_crop_recommendation(request: CropRecommendationRequest):
    """
    Predict best crop based on soil and weather conditions using ML model.
    """
    if model is None:
        raise HTTPException(status_code=500, detail="Crop recommendation model not loaded. Check server logs.")

    try:
        # Prepare input features
        features = np.array([[
            request.N,
            request.P,
            request.K,
            request.temperature,
            request.humidity,
            request.ph,
            request.rainfall
        ]])

        # Predict
        prediction = model.predict(features)
        
        # Check if probability is available
        if hasattr(model, "predict_proba"):
            proba = model.predict_proba(features)[0]
            classes = model.classes_
            
            # Get top 3 recommendations
            top_indices = np.argsort(proba)[::-1][:3]
            recommendations = []
            for idx in top_indices:
                recommendations.append({
                    "crop": decode_crop_label(classes[idx]),
                    "probability": round(float(proba[idx]) * 100, 2)
                })
        else:
            # Simple prediction
            recommendations = [{"crop": decode_crop_label(prediction[0]), "probability": 90.0}]

        return {
            "success": True,
            "data": {
                "top_recommendations": recommendations,
                "input_parameters": request.dict(),
                "note": "ML Model Prediction"
            },
            "message": "Crop recommendations generated successfully"
        }

    except Exception as e:
        print(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
