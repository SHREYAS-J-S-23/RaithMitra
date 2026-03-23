from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, Optional, List
import numpy as np
import joblib
import pandas as pd
import sys
import importlib
import warnings

# Suppress warnings
warnings.filterwarnings("ignore")

router = APIRouter(prefix="/predict", tags=["yield"])

# Global model variables
model = None
label_encoders = {}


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

def load_yield_model(model_path: str):
    """Load the yield prediction model."""
    global model
    try:
        ensure_numpy_pickle_compat()

        model = joblib.load(model_path)
        print(f"✅ Yield prediction model loaded from {model_path}")
        return True
    except Exception as e:
        print(f"❌ Failed to load yield model: {e}")
        model = None
        return False

def load_label_encoders(encoder_path: str):
    """Load the label encoders dictionary."""
    global label_encoders
    try:
        ensure_numpy_pickle_compat()

        label_encoders = joblib.load(encoder_path)
        print(f"✅ Label encoders loaded from {encoder_path}")
        return True
    except Exception as e:
        print(f"❌ Failed to load label encoders: {e}")
        label_encoders = {}
        return False

class YieldRequest(BaseModel):
    crop: str
    state: Optional[str] = "Karnataka"
    district: Optional[str] = "Mysore"
    season: Optional[str] = "Kharif"
    area: float = 1.0

@router.post("/yield")
async def predict_yield(request: YieldRequest):
    """
    Predict crop yield based on crop type, location, and area using ML model.
    """
    if model is None:
        raise HTTPException(status_code=500, detail="Yield prediction model not loaded. Check server logs.")

    try:
        # Prepare input data
        # Common Kaggle dataset features: State_Name, District_Name, Crop_Year, Season, Crop, Area
        # I'll use a fixed year (e.g., 2024 or 2025)
        crop_year = 2025

        # Encode categorical features
        def encode(feature, value):
            le = label_encoders.get(feature)
            if le:
                try:
                    # Check if value in classes
                    if value in le.classes_:
                         return le.transform([value])[0]
                    else:
                        # Fallback to first class (safe default)
                        return le.transform([le.classes_[0]])[0]
                except Exception as e:
                    print(f"Encoding error for {feature}: {e}")
                    return 0
            return 0

        state_enc = encode("State_Name", request.state)
        district_enc = encode("District_Name", request.district)
        season_enc = encode("Season", request.season)
        crop_enc = encode("Crop", request.crop)
        
        # Prepare feature vector
        features = np.array([[state_enc, district_enc, crop_year, season_enc, crop_enc, request.area]])
        
        # Predict
        predicted_yield = model.predict(features)[0]
        
        total_kg = max(0, round(float(predicted_yield), 2))
        yield_per_ha = round(total_kg / request.area, 2) if request.area > 0 else 0
        
        # Simple price estimation for income
        price_map = {"Rice": 25, "Wheat": 30, "Maize": 20, "Cotton": 60}
        price = price_map.get(request.crop, 20)
        estimated_income = total_kg * price

        return {
            "success": True,
            "data": {
                "crop": request.crop,
                "district": request.district,
                "season": request.season,
                "area_acres": request.area,
                "yield_per_ha": yield_per_ha,
                "total_kg": total_kg,
                "estimated_income": estimated_income,
                "note": "ML Model Prediction"
            }
        }

    except Exception as e:
        print(f"Yield prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
