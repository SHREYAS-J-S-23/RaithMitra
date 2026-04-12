import joblib
import numpy as np
import pandas as pd

model = joblib.load('models/crop_recommendation_model.pkl')

feats = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
tests = [
    ('Rice (high rain/humid)',    [80, 47, 40, 23,   82,  6.4, 250]),
    ('Jute (warm/moderate rain)', [78, 46, 40, 25,   79,  6.7, 175]),
    ('Wheat (cool/dry)',          [80, 50, 40, 16,   52,  6.5,  68]),
    ('Maize (warm/moderate)',     [80, 50, 20, 22,   65,  6.5,  90]),
    ('Cotton (high N/low K)',    [118, 46, 20, 24,   80,  6.9,  80]),
    ('Soybean (warm/low-humid)', [ 40, 45, 33, 27,   50,  6.7,  62]),
    ('Sugarcane (tropical)',      [125, 52, 47, 30,   76,  6.5, 195]),
    ('Tomato (warm/moist)',       [ 70, 75, 57, 25,   82,  6.3, 100]),
    ('Potato (cool/moist)',       [100, 67, 57, 16,   64,  5.6,  70]),
]

print(f"{'Crop Test':<30} {'Prediction':<15} {'Confidence':<12} Status")
print('-' * 68)
all_pass = True
for label, vals in tests:
    X = pd.DataFrame([vals], columns=feats)
    proba = model.predict_proba(X)[0]
    top_idx = int(np.argsort(proba)[::-1][0])
    pred = model.classes_[top_idx]
    conf = proba[top_idx] * 100
    status = 'PASS' if conf >= 60 else 'LOW'
    if conf < 60:
        all_pass = False
    print(f"{label:<30} {pred:<15} {conf:>8.1f}%   {status}")

print()
print("All tests PASSED (>=60% confidence)" if all_pass else "Some tests are below 60% - see above")
