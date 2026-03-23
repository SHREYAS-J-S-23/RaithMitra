from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import numpy as np
import joblib
import os

router = APIRouter(prefix="/predict", tags=["fertilizer"])

# Global model variable
model = None

def load_fertilizer_model(model_path: str):
    """Load the fertilizer recommendation model."""
    global model
    try:
        model = joblib.load(model_path)
        print(f"✅ Fertilizer model loaded from {model_path}")
    except Exception as e:
        print(f"❌ Failed to load fertilizer model: {model_path} - {e}")
        model = None

class FertilizerRequest(BaseModel):
    crop: str
    N: float = 50
    P: float = 30
    K: float = 20
    soil_type: str = "red"


def recommend_fertilizer_rule_based(request: FertilizerRequest) -> str:
    """Simple agronomic fallback recommendation when ML model isn't directly usable."""
    n, p, k = request.N, request.P, request.K

    if n < 40:
        return "Urea (Nitrogen-rich fertilizer)"
    if p < 25:
        return "Single Super Phosphate (Phosphorus-rich fertilizer)"
    if k < 25:
        return "Muriate of Potash (Potassium-rich fertilizer)"
    if n > 120 and p > 80 and k > 80:
        return "Compost / FYM (Avoid excess chemical fertilizer)"

    return "NPK 19-19-19 (Balanced fertilizer)"

@router.post("/fertilizer")
async def recommend_fertilizer(request: FertilizerRequest):
    """
    Recommend fertilizer based on inputs using ML model.
    """
    if model is None:
        raise HTTPException(status_code=500, detail="Fertilizer recommendation model not loaded. Check server logs.")

    try:
        # Simplified encoding logic (assuming numeric inputs for now or handled by pipeline)
        # If the model expects specific feature order, this needs to be aligned.
        # Assuming order: [Temp, Humidity, Moisture, Soil Type, Crop Type, Nitrogen, Potassium, Phosphorous]
        # Using safe defaults for missing weather data
        
        # Simple encoding maps
        soil_map = {'sandy': 0, 'loamy': 1, 'black': 2, 'red': 3, 'clayey': 4}
        crop_map = {'rice': 0, 'maize': 1, 'chickpea': 2, 'kidneybeans': 3, 'pigeonpeas': 4,
                   'mothbeans': 5, 'mungbean': 6, 'blackgram': 7, 'lentil': 8, 'pomegranate': 9,
                   'banana': 10, 'mango': 11, 'grapes': 12, 'watermelon': 13, 'muskmelon': 14,
                   'apple': 15, 'orange': 16, 'papaya': 17, 'coconut': 18, 'cotton': 19,
                   'jute': 20, 'coffee': 21}

        soil_val = soil_map.get(request.soil_type.lower(), 0)
        crop_val = crop_map.get(request.crop.lower(), 0)
        
        features = np.array([[
            26, # Temp (avg)
            52, # Humidity (avg)
            38, # Moisture (avg)
            soil_val,
            crop_val,
            request.N,
            request.K,
            request.P
        ]])
        
        if hasattr(model, 'predict'):
            prediction = model.predict(features)
            recommended_fertilizer = prediction[0]
            source = "ml-model"
        else:
            # Some artifacts may be metadata dicts/placeholders
            recommended_fertilizer = recommend_fertilizer_rule_based(request)
            source = "rule-fallback"
        
        return {
            "success": True,
            "data": {
                "fertilizer": str(recommended_fertilizer),
                "crop": request.crop,
                "soil_type": request.soil_type,
                "quantity": "As per local guidelines",
                "note": "ML Model Prediction" if source == "ml-model" else "Rule-based fallback recommendation",
                "source": source
            },
            "message": "Fertilizer recommendation generated successfully"
        }

    except Exception as e:
        print(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
