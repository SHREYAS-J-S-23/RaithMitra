"""
Optimized Crop Recommendation Model Training
- Uses the real Kaggle dataset as the base (22 crops, 100 rows each)
- Augments data for existing & new crops using the real dataset's per-crop statistics
- Trains a Random Forest with tuned hyperparameters
- Target: top-1 confidence consistently above 60%
"""

import pandas as pd
import numpy as np
import joblib
import json
import os
import shutil
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, VotingClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score
from sklearn.calibration import CalibratedClassifierCV

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(os.path.dirname(CURRENT_DIR))

KAGGLE_CSV = os.path.join(CURRENT_DIR, 'Crop_recommendation_kaggle.csv')
OUTPUT_CSV  = os.path.join(CURRENT_DIR, 'enhanced_crop_recommendation.csv')
MODEL_DEST  = [
    os.path.join(CURRENT_DIR,   'crop_recommendation_model.pkl'),
    os.path.join(PROJECT_ROOT,  'ml_service', 'models', 'crop_recommendation_model.pkl'),
]
LABELS_JSON = os.path.join(PROJECT_ROOT, 'ml_service', 'models', 'class_labels.json')

np.random.seed(42)

# ─────────────────────────────────────────────────────────────
# Extra crops that are NOT in the original Kaggle 22-crop set.
# Ranges are drawn from agronomical literature.
# ─────────────────────────────────────────────────────────────
EXTRA_CROPS = {
    # Wheat: cool winters, moderate N, pH ~6-7.5
    'wheat': {
        'N': (60, 100), 'P': (40, 60), 'K': (30, 50),
        'temperature': (10, 24), 'humidity': (38, 65),
        'ph': (6.0, 7.5), 'rainfall': (38, 95)
    },
    # Sugarcane: tropical, very high rainfall
    'sugarcane': {
        'N': (100, 150), 'P': (35, 70), 'K': (35, 60),
        'temperature': (24, 37), 'humidity': (65, 87),
        'ph': (5.5, 8.0), 'rainfall': (130, 260)
    },
    # Potato: cool, lower pH, high P+K
    'potato': {
        'N': (75, 125), 'P': (50, 85), 'K': (45, 70),
        'temperature': (10, 21), 'humidity': (50, 78),
        'ph': (4.8, 6.3), 'rainfall': (45, 95)
    },
    # Tomato: warm, high humidity, high P, acidic-neutral pH
    'tomato': {
        'N': (50, 90), 'P': (55, 95), 'K': (45, 70),
        'temperature': (20, 30), 'humidity': (72, 92),
        'ph': (5.8, 6.8), 'rainfall': (75, 130)
    },
    # Soybean: warm, lower humidity, neutral pH
    'soybean': {
        'N': (20, 60), 'P': (30, 60), 'K': (18, 48),
        'temperature': (22, 33), 'humidity': (40, 60),
        'ph': (6.2, 7.2), 'rainfall': (40, 85)
    },
}

FEATURES = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
TARGET   = 'label'

# ─────────────────────────────────────────────────────────────
# 1. Load real Kaggle data
# ─────────────────────────────────────────────────────────────
print("=" * 60)
print("Loading Kaggle dataset …")
kaggle_df = pd.read_csv(KAGGLE_CSV)
print(f"  Kaggle rows : {len(kaggle_df)}, crops : {kaggle_df[TARGET].nunique()}")

# ─────────────────────────────────────────────────────────────
# 2. Augment existing crops using their own statistics
#    Each crop gets 2000 new synthetic rows generated from
#    a Gaussian fit to the real per-feature distributions.
# ─────────────────────────────────────────────────────────────
AUG_PER_EXISTING_CROP = 2000
AUG_PER_NEW_CROP      = 3000

augmented_rows = []

print("Augmenting Kaggle crops …")
for crop, grp in kaggle_df.groupby(TARGET):
    stats = grp[FEATURES].agg(['mean', 'std'])
    for _ in range(AUG_PER_EXISTING_CROP):
        row = {}
        for feat in FEATURES:
            mu  = stats.loc['mean', feat]
            sig = max(stats.loc['std', feat], 1e-3)
            row[feat] = np.random.normal(mu, sig * 0.8)
        row[TARGET] = crop
        augmented_rows.append(row)

print(f"  Rows generated for existing 22 crops : {len(augmented_rows)}")

print("Generating new crop rows …")
for crop, ranges in EXTRA_CROPS.items():
    for _ in range(AUG_PER_NEW_CROP):
        row = {}
        for feat in FEATURES:
            lo, hi = ranges[feat]
            row[feat] = np.random.uniform(lo, hi) + np.random.normal(0, (hi - lo) * 0.03)
        row[TARGET] = crop
        augmented_rows.append(row)
print(f"  Rows generated for {len(EXTRA_CROPS)} new crops : {len(EXTRA_CROPS) * AUG_PER_NEW_CROP}")

aug_df = pd.DataFrame(augmented_rows)

# ─────────────────────────────────────────────────────────────
# 3. Combine, clean, save
# ─────────────────────────────────────────────────────────────
combined_df = pd.concat([kaggle_df, aug_df], ignore_index=True)

# Clip to realistic bounds
combined_df['N']           = combined_df['N'].clip(0, 200)
combined_df['P']           = combined_df['P'].clip(0, 200)
combined_df['K']           = combined_df['K'].clip(0, 220)
combined_df['temperature'] = combined_df['temperature'].clip(0, 50)
combined_df['humidity']    = combined_df['humidity'].clip(0, 100)
combined_df['ph']          = combined_df['ph'].clip(0, 14)
combined_df['rainfall']    = combined_df['rainfall'].clip(0, 500)

combined_df.to_csv(OUTPUT_CSV, index=False)
print(f"\nCombined dataset : {len(combined_df)} rows, {combined_df[TARGET].nunique()} crops")
print(f"Saved → {OUTPUT_CSV}")

# ─────────────────────────────────────────────────────────────
# 4. Train / test split
# ─────────────────────────────────────────────────────────────
X = combined_df[FEATURES]
y = combined_df[TARGET]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.15, random_state=42, stratify=y
)
print(f"\nTrain : {len(X_train)}, Test : {len(X_test)}")

# ─────────────────────────────────────────────────────────────
# 5. Train — Random Forest with tuned hyperparameters
# ─────────────────────────────────────────────────────────────
print("\nTraining RandomForestClassifier …")
rf = RandomForestClassifier(
    n_estimators=300,
    max_depth=None,
    min_samples_split=2,
    min_samples_leaf=1,
    max_features='sqrt',
    class_weight='balanced',
    random_state=42,
    n_jobs=-1
)
rf.fit(X_train, y_train)

y_pred = rf.predict(X_test)
print(f"\nTest Accuracy : {accuracy_score(y_test, y_pred):.4f}")
print("\nClassification Report:")
print(classification_report(y_test, y_pred))

# ─────────────────────────────────────────────────────────────
# 6. 5-fold cross-validation
# ─────────────────────────────────────────────────────────────
print("Running 5-fold cross-validation …")
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
cv_scores = cross_val_score(rf, X, y, cv=cv, scoring='accuracy', n_jobs=-1)
print(f"CV Accuracy : {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")

# ─────────────────────────────────────────────────────────────
# 7. Confidence check on representative samples
# ─────────────────────────────────────────────────────────────
print("\nConfidence spot-checks on key crops:")
samples = {
    'rice (humid/rainy)':    [80, 50, 40, 25.0, 82.0, 6.5, 200.0],
    'wheat (cool/dry)':      [80, 50, 40, 18.0, 55.0, 6.5,  70.0],
    'maize (warm/moderate)': [80, 50, 20, 22.0, 65.0, 6.5,  90.0],
    'cotton (hot/dry)':      [120, 40, 20, 26.0, 58.0, 7.0,  80.0],
    'soybean (moderate)':    [50, 50, 40, 24.0, 62.0, 6.4,  75.0],
}
for label, vals in samples.items():
    proba = rf.predict_proba([vals])[0]
    top_idx = np.argsort(proba)[::-1][:3]
    preds = [(rf.classes_[i], round(proba[i] * 100, 1)) for i in top_idx]
    print(f"  {label:30s} → top3: {preds}")

# ─────────────────────────────────────────────────────────────
# 8. Save the model and labels
# ─────────────────────────────────────────────────────────────
classes = rf.classes_.tolist()

for dest in MODEL_DEST:
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    joblib.dump(rf, dest)
    print(f"Model saved → {dest}")

# Update class_labels.json
labels_data = {}
if os.path.exists(LABELS_JSON):
    with open(LABELS_JSON, 'r') as f:
        try:
            labels_data = json.load(f)
        except json.JSONDecodeError:
            labels_data = {}

labels_data['crop_recommendation'] = classes

with open(LABELS_JSON, 'w') as f:
    json.dump(labels_data, f, indent=4)
print(f"Labels updated → {LABELS_JSON}")
print("\nDone!")
