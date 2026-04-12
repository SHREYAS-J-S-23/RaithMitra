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

# Label mapping for common crop recommendation datasets (27 classes)
CROP_LABELS = [
    'apple', 'banana', 'blackgram', 'chickpea', 'coconut', 'coffee', 'cotton',
    'grapes', 'jute', 'kidneybeans', 'lentil', 'maize', 'mango', 'mothbeans',
    'mungbean', 'muskmelon', 'orange', 'papaya', 'pigeonpeas', 'pomegranate',
    'potato', 'rice', 'soybean', 'sugarcane', 'tomato', 'watermelon', 'wheat'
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


def _fallback_crop_recommendation(request: CropRecommendationRequest):
    """Generate a deterministic fallback recommendation when ML model is unavailable."""
    # Simple weighted suitability scores from common agronomy ranges.
    score_rice = 0.0
    score_maize = 0.0
    score_cotton = 0.0
    score_wheat = 0.0

    # Rice: higher humidity/rainfall, warmer temps.
    score_rice += 25 if request.humidity >= 65 else 10
    score_rice += 25 if request.rainfall >= 140 else 10
    score_rice += 20 if 22 <= request.temperature <= 34 else 8
    score_rice += 15 if 5.0 <= request.ph <= 7.5 else 6
    score_rice += 15 if request.N >= 40 else 8

    # Maize: moderate rainfall/humidity, near-neutral pH.
    score_maize += 25 if 45 <= request.humidity <= 70 else 10
    score_maize += 20 if 70 <= request.rainfall <= 180 else 8
    score_maize += 25 if 18 <= request.temperature <= 32 else 10
    score_maize += 20 if 5.8 <= request.ph <= 7.5 else 8
    score_maize += 10 if request.N >= 35 and request.K >= 30 else 5

    # Cotton: warm temps, lower humidity, moderate rainfall.
    score_cotton += 30 if 22 <= request.temperature <= 36 else 10
    score_cotton += 20 if 40 <= request.humidity <= 65 else 8
    score_cotton += 20 if 50 <= request.rainfall <= 140 else 8
    score_cotton += 15 if 5.5 <= request.ph <= 8.0 else 6
    score_cotton += 15 if request.K >= 35 else 8

    # Wheat: cooler temps, lower rainfall
    score_wheat += 30 if 10 <= request.temperature <= 25 else 10
    score_wheat += 20 if 40 <= request.humidity <= 70 else 8
    score_wheat += 20 if 40 <= request.rainfall <= 100 else 8
    score_wheat += 15 if 6.0 <= request.ph <= 7.0 else 6
    score_wheat += 15 if request.N >= 60 else 8

    ranked = sorted([
        ("rice", score_rice),
        ("maize", score_maize),
        ("cotton", score_cotton),
        ("wheat", score_wheat),
    ], key=lambda x: x[1], reverse=True)

    top = ranked[:3]
    total = sum(max(x[1], 1.0) for x in top)
    recommendations = [
        {
            "crop": crop,
            "probability": round((max(score, 1.0) / total) * 100, 2)
        }
        for crop, score in top
    ]

    return {
        "success": True,
        "data": {
            "top_recommendations": recommendations,
            "input_parameters": request.dict(),
            "note": "Fallback recommendation (model unavailable)"
        },
        "message": "Crop recommendations generated successfully"
    }

@router.post("/crop-recommend")
async def predict_crop_recommendation(request: CropRecommendationRequest):
    """
    Predict best crop based on soil and weather conditions using ML model.
    """
    if model is None:
        return _fallback_crop_recommendation(request)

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
        return _fallback_crop_recommendation(request)
