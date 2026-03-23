from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
import sys

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Import routes - import directly to avoid circular imports
from routes import crop_recommend, yield_predict, fertilizer, irrigation, disease

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ML_MODELS_DIR = os.path.join(PROJECT_ROOT, "ml_models")
SERVICE_MODELS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")


def _first_existing_path(paths):
    for p in paths:
        if p and os.path.exists(p):
            return p
    return None

# Model loading functions
def load_crop_recommendation_model():
    """Load crop recommendation model from models folder."""
    model_paths = [
        os.path.join(ML_MODELS_DIR, "crop_recomendation", "crop_recommendation_model.pkl"),
        os.path.join(SERVICE_MODELS_DIR, "crop_recommendation_model.pkl"),
        os.path.join(PROJECT_ROOT, "models", "crop_recommendation_model.pkl"),
    ]

    model_path = _first_existing_path(model_paths)
    if model_path:
        try:
            loaded = crop_recommend.load_crop_model(model_path)
            if loaded:
                print(f"✓ Crop recommendation model loaded from: {model_path}")
                return True
        except Exception as e:
            print(f"Warning: Could not load crop model from {model_path}: {e}")

    print("Warning: Crop recommendation model not found. Crop recommendation endpoint will return error.")
    return False

def load_yield_prediction_models():
    """Load yield prediction model and label encoders."""
    model_path = _first_existing_path([
        os.path.join(ML_MODELS_DIR, "yield_prediction", "crop_yield_model.pkl"),
        os.path.join(SERVICE_MODELS_DIR, "crop_yield_model.pkl"),
        os.path.join(PROJECT_ROOT, "models", "crop_yield_model.pkl"),
    ])
    encoder_path = _first_existing_path([
        os.path.join(ML_MODELS_DIR, "yield_prediction", "label_encoders.pkl"),
        os.path.join(SERVICE_MODELS_DIR, "label_encoders.pkl"),
        os.path.join(PROJECT_ROOT, "models", "label_encoders.pkl"),
    ])

    # Try to load models
    model_loaded = False
    encoder_loaded = False

    if model_path and os.path.exists(model_path):
        try:
            model_loaded = bool(yield_predict.load_yield_model(model_path))
            if model_loaded:
                print(f"✓ Crop yield model loaded from: {model_path}")
        except Exception as e:
            print(f"Warning: Could not load yield model from {model_path}: {e}")

    if encoder_path and os.path.exists(encoder_path):
        try:
            encoder_loaded = bool(yield_predict.load_label_encoders(encoder_path))
            if encoder_loaded:
                print(f"✓ Label encoders loaded from: {encoder_path}")
        except Exception as e:
            print(f"Warning: Could not load label encoders from {encoder_path}: {e}")

    if not model_loaded:
        print("Warning: Yield prediction model not found. Yield endpoint will return error.")
    if not encoder_loaded:
        print("Warning: Label encoders not found. Some features may not work properly.")

    return model_loaded and encoder_loaded

def load_fertilizer_model():
    """Load fertilizer recommendation model."""
    model_path = _first_existing_path([
        os.path.join(ML_MODELS_DIR, "fertilizer", "fertilizer_model.pkl"),
        os.path.join(SERVICE_MODELS_DIR, "fertilizer_model.pkl"),
        os.path.join(PROJECT_ROOT, "models", "fertilizer_model.pkl"),
    ])

    if model_path and os.path.exists(model_path):
        try:
            fertilizer.load_fertilizer_model(model_path)
            print(f"✓ Fertilizer model loaded from: {model_path}")
        except Exception as e:
            print(f"Warning: Could not load fertilizer model from {model_path}: {e}")
    else:
        print("Warning: Fertilizer recommendation model not found. Fertilizer endpoint will return error.")
        print(f"Checked paths in: {ML_MODELS_DIR}, {SERVICE_MODELS_DIR}, {os.path.join(PROJECT_ROOT, 'models')}")

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    print("=" * 60)
    print("Starting RayTamitra ML Service...")
    print("=" * 60)

    # Load models on startup
    print("\nLoading ML models...")
    load_crop_recommendation_model()
    load_yield_prediction_models()
    load_fertilizer_model()
    print("\nModel loading complete!")
    print("=" * 60)

    yield

    # Shutdown
    print("\nShutting down RayTamitra ML Service...")

# Create FastAPI app with lifespan
app = FastAPI(
    title="RayTamitra ML Service",
    description="Machine Learning API for crop recommendations, yield prediction, fertilizer recommendations, and disease detection",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(crop_recommend.router)
app.include_router(yield_predict.router)
app.include_router(fertilizer.router)
app.include_router(irrigation.router)
app.include_router(disease.router)

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    model_status = {
        "disease": disease.model is not None,
        "crop_recommendation": crop_recommend.model is not None,
        "yield_model": yield_predict.model is not None,
        "yield_label_encoders": bool(yield_predict.label_encoders),
        "fertilizer": fertilizer.model is not None,
    }

    return {
        "success": True,
        "data": {
            "status": "healthy",
            "service": "RayTamitra ML Service",
            "version": "1.0.0",
            "model_status": model_status,
            "endpoints": [
                "POST /predict/disease",
                "POST /predict/crop-recommend",
                "POST /predict/yield",
                "POST /predict/fertilizer",
                "POST /predict/irrigation",
                "GET /health"
            ]
        },
        "message": "Service is running successfully"
    }

@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "success": True,
        "data": {
            "service": "RayTamitra ML Service",
            "version": "1.0.0",
            "description": "ML-powered agricultural recommendations API",
            "documentation": "/docs",
            "health_check": "/health"
        },
        "message": "Welcome to RayTamitra ML Service"
    }

if __name__ == "__main__":
    import uvicorn

    print("\n" + "=" * 60)
    print("Starting FastAPI server...")
    print("API Documentation: http://localhost:8000/docs")
    print("Health Check: http://localhost:8000/health")
    print("=" * 60 + "\n")

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        reload=False,
        log_level="info"
    )
