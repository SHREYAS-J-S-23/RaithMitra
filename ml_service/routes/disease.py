try:
    import tensorflow as tf
    TF_AVAILABLE = True
except ImportError:
    TF_AVAILABLE = False
    tf = None

import numpy as np
from PIL import Image
import io
import json
import zipfile
import tempfile
import shutil
from fastapi import APIRouter, UploadFile, File, HTTPException
import warnings
warnings.filterwarnings('ignore')

router = APIRouter()

import os
import sys

# Get absolute path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(BASE_DIR)

# Model loading logic
PROJECT_ROOT = os.path.dirname(BASE_DIR)
DISEASE_MODEL_PATHS = [
    os.path.join(PROJECT_ROOT, "ml_models", "plant_disease", "plant_disease_model.keras"),
    os.path.join(BASE_DIR, "models", "plant_disease_model.keras"),
    os.path.join(PROJECT_ROOT, "models", "plant_disease_model.keras"),
]
CLASS_LABELS_PATHS = [
    os.path.join(BASE_DIR, "models", "class_labels.json"),
    os.path.join(PROJECT_ROOT, "models", "class_labels.json"),
]


def first_existing_path(paths):
    for p in paths:
        if os.path.exists(p):
            return p
    return None


def _remove_unsupported_keras_keys(obj):
    """Recursively remove keys that break cross-version Keras deserialization."""
    if isinstance(obj, dict):
        obj.pop("quantization_config", None)
        obj.pop("optional", None)

        # InputLayer compatibility: older exports may store batch_shape only.
        if obj.get("class_name") == "InputLayer" and isinstance(obj.get("config"), dict):
            cfg = obj["config"]
            batch_shape = cfg.get("batch_shape") or cfg.get("batch_input_shape")
            if "shape" not in cfg and isinstance(batch_shape, list) and len(batch_shape) >= 2:
                cfg["shape"] = batch_shape[1:]
            cfg.pop("batch_shape", None)
            cfg.pop("batch_input_shape", None)

        # Functional compatibility: old exports may store a flat list instead of nested list.
        if obj.get("class_name") == "Functional" and isinstance(obj.get("config"), dict):
            cfg = obj["config"]
            input_layers = cfg.get("input_layers")
            output_layers = cfg.get("output_layers")

            if isinstance(input_layers, list) and input_layers and isinstance(input_layers[0], str):
                cfg["input_layers"] = [input_layers]

            if isinstance(output_layers, list) and output_layers and isinstance(output_layers[0], str):
                cfg["output_layers"] = [output_layers]

        # Keep walking nested structures
        for k in list(obj.keys()):
            obj[k] = _remove_unsupported_keras_keys(obj[k])
        return obj
    if isinstance(obj, list):
        return [_remove_unsupported_keras_keys(x) for x in obj]
    return obj


def load_disease_model_compat(model_path):
    """Load Keras model with compatibility fallback for older/newer serialized configs."""
    if not TF_AVAILABLE:
        raise ImportError("TensorFlow is not available. Cannot load disease model.")
    
    # First attempt: normal load
    try:
        return tf.keras.models.load_model(model_path, compile=False)
    except Exception as first_err:
        err_msg = str(first_err)
        # Fallback for known config compatibility issues
        if "quantization_config" not in err_msg and "could not be deserialized" not in err_msg:
            raise

        with tempfile.TemporaryDirectory() as tmpdir:
            extracted = os.path.join(tmpdir, "extracted")
            sanitized_path = os.path.join(tmpdir, "sanitized_model.keras")
            os.makedirs(extracted, exist_ok=True)

            with zipfile.ZipFile(model_path, "r") as zin:
                zin.extractall(extracted)

            config_file = os.path.join(extracted, "config.json")
            if not os.path.exists(config_file):
                # If this isn't a zip-based .keras layout, re-raise original error
                raise first_err

            with open(config_file, "r", encoding="utf-8") as f:
                config_data = json.load(f)

            config_data = _remove_unsupported_keras_keys(config_data)

            with open(config_file, "w", encoding="utf-8") as f:
                json.dump(config_data, f)

            with zipfile.ZipFile(sanitized_path, "w", compression=zipfile.ZIP_DEFLATED) as zout:
                for root, _, files in os.walk(extracted):
                    for file_name in files:
                        abs_file = os.path.join(root, file_name)
                        rel_file = os.path.relpath(abs_file, extracted)
                        zout.write(abs_file, rel_file)

            return tf.keras.models.load_model(sanitized_path, compile=False)


DISEASE_MODEL_PATH = first_existing_path(DISEASE_MODEL_PATHS)
CLASS_LABELS_PATH = first_existing_path(CLASS_LABELS_PATHS)

# Load model at startup
if not TF_AVAILABLE:
    model = None
    print(f"⚠️ TensorFlow not available. Disease detection will be disabled.")
else:
    try:
        if DISEASE_MODEL_PATH and os.path.exists(DISEASE_MODEL_PATH):
            model = load_disease_model_compat(DISEASE_MODEL_PATH)
            print(f"✅ Plant disease model loaded successfully from {DISEASE_MODEL_PATH}")
        else:
            model = None
            print(f"❌ Disease model file not found. Checked: {DISEASE_MODEL_PATHS}")
    except Exception as e:
        model = None
        error_text = str(e)
        if len(error_text) > 500:
            error_text = error_text[:500] + "..."
        print(f"❌ Failed to load disease model: {error_text}")
        print("ℹ️ Hint: This .keras file appears to be from a different Keras/TensorFlow version.")

# Load class labels
try:
    if CLASS_LABELS_PATH and os.path.exists(CLASS_LABELS_PATH):
        with open(CLASS_LABELS_PATH) as f:
            class_labels = json.load(f)
        print(f"✅ Class labels loaded: {len(class_labels)} classes")
    else:
        class_labels = {}
        print(f"❌ Class labels file not found. Checked: {CLASS_LABELS_PATHS}")
except Exception as e:
    class_labels = {}
    print(f"❌ Failed to load class labels: {e}")

DISEASE_INFO = {
    "Tomato___Early_blight":           {"severity": "Medium", "treatment": "Apply copper-based fungicide. Remove and destroy infected leaves. Avoid overhead watering."},
    "Tomato___Late_blight":            {"severity": "High",   "treatment": "Apply mancozeb fungicide immediately. Remove infected plants completely."},
    "Tomato___Leaf_Mold":              {"severity": "Medium", "treatment": "Improve air circulation. Apply fungicide containing chlorothalonil."},
    "Tomato___Septoria_leaf_spot":     {"severity": "Medium", "treatment": "Remove infected leaves. Apply mancozeb or copper fungicide."},
    "Tomato___Spider_mites Two-spotted_spider_mite": {"severity": "Medium", "treatment": "Apply miticide or neem oil spray. Keep plants well watered."},
    "Tomato___Target_Spot":            {"severity": "Medium", "treatment": "Apply fungicide. Remove heavily infected leaves."},
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus": {"severity": "High", "treatment": "Remove and destroy infected plants. Control whitefly population."},
    "Tomato___Tomato_mosaic_virus":    {"severity": "High",   "treatment": "Remove infected plants. Disinfect tools. Control aphids."},
    "Tomato___healthy":                {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Potato___Early_blight":           {"severity": "Medium", "treatment": "Apply chlorothalonil fungicide. Remove lower infected leaves."},
    "Potato___Late_blight":            {"severity": "High",   "treatment": "Apply metalaxyl fungicide. Destroy infected plants immediately."},
    "Potato___healthy":                {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot": {"severity": "Medium", "treatment": "Apply triazole fungicide. Plant resistant varieties."},
    "Corn_(maize)___Common_rust_":     {"severity": "Medium", "treatment": "Apply triazole fungicide. Plant resistant varieties next season."},
    "Corn_(maize)___Northern_Leaf_Blight": {"severity": "Medium", "treatment": "Apply fungicide at early infection stage. Use resistant hybrids."},
    "Corn_(maize)___healthy":          {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Rice___Leaf_scald":               {"severity": "Medium", "treatment": "Apply propiconazole fungicide. Ensure proper field drainage."},
    "Rice___Brown_spot":               {"severity": "Medium", "treatment": "Apply mancozeb fungicide. Ensure balanced fertilization."},
    "Rice___Neck_Blast":               {"severity": "High",   "treatment": "Apply tricyclazole fungicide immediately at boot stage."},
    "Apple___Apple_scab":              {"severity": "Medium", "treatment": "Apply captan or mancozeb fungicide. Remove fallen leaves."},
    "Apple___Black_rot":               {"severity": "High",   "treatment": "Prune infected branches. Apply copper-based fungicide."},
    "Apple___Cedar_apple_rust":        {"severity": "Medium", "treatment": "Apply myclobutanil fungicide. Remove nearby cedar trees if possible."},
    "Apple___healthy":                 {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Grape___Black_rot":               {"severity": "High",   "treatment": "Apply mancozeb fungicide. Remove infected berries and leaves."},
    "Grape___Esca_(Black_Measles)":    {"severity": "High",   "treatment": "Prune infected wood. Apply fungicide to pruning wounds."},
    "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)": {"severity": "Medium", "treatment": "Apply copper fungicide. Improve vineyard air circulation."},
    "Grape___healthy":                 {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Pepper,_bell___Bacterial_spot":   {"severity": "Medium", "treatment": "Apply copper bactericide. Avoid overhead irrigation."},
    "Pepper,_bell___healthy":          {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Strawberry___Leaf_scorch":        {"severity": "Medium", "treatment": "Remove infected leaves. Apply fungicide. Improve drainage."},
    "Strawberry___healthy":            {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Peach___Bacterial_spot":          {"severity": "Medium", "treatment": "Apply copper bactericide during early season. Avoid wetting foliage."},
    "Peach___healthy":                 {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Cherry_(including_sour)___Powdery_mildew": {"severity": "Medium", "treatment": "Apply sulfur or potassium bicarbonate fungicide."},
    "Cherry_(including_sour)___healthy": {"severity": "None", "treatment": "Plant is healthy. No treatment needed."},
    "Squash___Powdery_mildew":         {"severity": "Medium", "treatment": "Apply neem oil or potassium bicarbonate spray."},
    "Blueberry___healthy":             {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Raspberry___healthy":             {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Soybean___healthy":               {"severity": "None",   "treatment": "Plant is healthy. No treatment needed."},
    "Orange___Haunglongbing_(Citrus_greening)": {"severity": "High", "treatment": "Remove and destroy infected trees. Control psyllid insect population."},
}

@router.post("/predict/disease")
async def predict_disease(file: UploadFile = File(...)):
    
    if not TF_AVAILABLE:
        raise HTTPException(status_code=503, detail="Disease detection service is currently unavailable (TensorFlow not installed). Please try again later.")

    # Check model loaded
    if model is None:
        raise HTTPException(status_code=500, detail="Disease model not loaded. Check server logs.")

    try:
        # Read and preprocess image
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB").resize((224, 224))
        img_array = np.array(img, dtype=np.float32) / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        # Run prediction
        predictions = model.predict(img_array, verbose=0)
        confidence = float(np.max(predictions)) * 100
        pred_index = str(np.argmax(predictions))
        pred_class = class_labels.get(pred_index, "Unknown")

        # Get disease info
        info = DISEASE_INFO.get(pred_class, {
            "severity": "Unknown",
            "treatment": "Consult your local agricultural officer for advice."
        })

        # Clean up class name for display
        display_name = pred_class.replace("___", " — ").replace("_", " ")

        return {
            "success": True,
            "mock": False,
            "disease": display_name,
            "raw_class": pred_class,
            "confidence": round(confidence, 2),
            "severity": info["severity"],
            "treatment": info["treatment"]
        }

    except Exception as e:
        print(f"Disease prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
