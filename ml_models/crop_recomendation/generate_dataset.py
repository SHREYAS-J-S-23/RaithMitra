import pandas as pd
import numpy as np
import random

# Seed for reproducibility
np.random.seed(42)
random.seed(42)

# Define crop requirements (approximate min and max for N, P, K, temperature, humidity, ph, rainfall)
crop_reqs = {
    'rice': {'N': (60, 100), 'P': (35, 60), 'K': (35, 45), 'temperature': (20, 27), 'humidity': (80, 85), 'ph': (5.0, 7.5), 'rainfall': (150, 300)},
    'maize': {'N': (60, 100), 'P': (35, 60), 'K': (15, 25), 'temperature': (18, 27), 'humidity': (55, 75), 'ph': (5.5, 7.5), 'rainfall': (60, 110)},
    'chickpea': {'N': (20, 60), 'P': (55, 80), 'K': (75, 85), 'temperature': (17, 21), 'humidity': (14, 20), 'ph': (5.5, 8.6), 'rainfall': (65, 95)},
    'kidneybeans': {'N': (0, 40), 'P': (55, 80), 'K': (15, 25), 'temperature': (15, 25), 'humidity': (18, 24), 'ph': (5.5, 6.0), 'rainfall': (60, 150)},
    'pigeonpeas': {'N': (0, 40), 'P': (55, 80), 'K': (15, 25), 'temperature': (18, 37), 'humidity': (30, 70), 'ph': (4.5, 7.5), 'rainfall': (90, 200)},
    'mothbeans': {'N': (0, 40), 'P': (35, 60), 'K': (15, 25), 'temperature': (24, 32), 'humidity': (40, 65), 'ph': (3.5, 9.9), 'rainfall': (30, 75)},
    'mungbean': {'N': (0, 40), 'P': (35, 60), 'K': (15, 25), 'temperature': (27, 30), 'humidity': (80, 90), 'ph': (6.2, 7.2), 'rainfall': (36, 60)},
    'blackgram': {'N': (20, 60), 'P': (55, 80), 'K': (15, 25), 'temperature': (25, 35), 'humidity': (60, 70), 'ph': (6.5, 7.8), 'rainfall': (60, 75)},
    'lentil': {'N': (0, 40), 'P': (55, 80), 'K': (15, 25), 'temperature': (18, 30), 'humidity': (60, 70), 'ph': (5.9, 7.8), 'rainfall': (35, 55)},
    'pomegranate': {'N': (0, 40), 'P': (0, 30), 'K': (35, 45), 'temperature': (18, 38), 'humidity': (80, 95), 'ph': (5.5, 7.2), 'rainfall': (100, 115)},
    'banana': {'N': (80, 120), 'P': (70, 95), 'K': (45, 55), 'temperature': (25, 30), 'humidity': (75, 85), 'ph': (5.5, 7.0), 'rainfall': (90, 120)},
    'mango': {'N': (0, 40), 'P': (15, 40), 'K': (25, 35), 'temperature': (27, 36), 'humidity': (45, 55), 'ph': (4.5, 7.0), 'rainfall': (85, 105)},
    'grapes': {'N': (0, 40), 'P': (120, 145), 'K': (195, 205), 'temperature': (8, 42), 'humidity': (80, 85), 'ph': (5.5, 6.5), 'rainfall': (65, 75)},
    'watermelon': {'N': (80, 120), 'P': (5, 30), 'K': (45, 55), 'temperature': (20, 26), 'humidity': (80, 90), 'ph': (6.0, 6.8), 'rainfall': (40, 60)},
    'muskmelon': {'N': (80, 120), 'P': (5, 30), 'K': (45, 55), 'temperature': (27, 29), 'humidity': (90, 95), 'ph': (6.0, 6.7), 'rainfall': (20, 30)},
    'apple': {'N': (0, 40), 'P': (120, 145), 'K': (195, 205), 'temperature': (21, 24), 'humidity': (90, 95), 'ph': (5.5, 6.5), 'rainfall': (100, 125)},
    'orange': {'N': (0, 40), 'P': (5, 30), 'K': (5, 15), 'temperature': (10, 35), 'humidity': (90, 95), 'ph': (6.0, 7.5), 'rainfall': (100, 120)},
    'papaya': {'N': (30, 75), 'P': (40, 70), 'K': (45, 55), 'temperature': (23, 44), 'humidity': (90, 95), 'ph': (6.5, 6.7), 'rainfall': (40, 250)},
    'coconut': {'N': (0, 40), 'P': (5, 30), 'K': (25, 35), 'temperature': (25, 30), 'humidity': (90, 100), 'ph': (5.0, 6.5), 'rainfall': (130, 225)},
    'cotton': {'N': (100, 140), 'P': (35, 60), 'K': (15, 25), 'temperature': (22, 26), 'humidity': (75, 85), 'ph': (5.8, 8.0), 'rainfall': (60, 100)},
    'jute': {'N': (60, 100), 'P': (35, 60), 'K': (35, 45), 'temperature': (23, 27), 'humidity': (70, 90), 'ph': (6.0, 7.5), 'rainfall': (150, 200)},
    'coffee': {'N': (80, 120), 'P': (15, 40), 'K': (25, 35), 'temperature': (23, 28), 'humidity': (50, 70), 'ph': (6.0, 7.5), 'rainfall': (110, 200)},
    
    # Newly Added Crops
    'wheat': {'N': (60, 100), 'P': (35, 60), 'K': (25, 35), 'temperature': (10, 25), 'humidity': (40, 70), 'ph': (6.0, 7.0), 'rainfall': (40, 100)},
    'sugarcane': {'N': (90, 150), 'P': (40, 80), 'K': (40, 60), 'temperature': (20, 35), 'humidity': (60, 85), 'ph': (6.0, 8.0), 'rainfall': (150, 250)},
    'potato': {'N': (70, 120), 'P': (40, 80), 'K': (40, 60), 'temperature': (15, 25), 'humidity': (50, 80), 'ph': (5.0, 6.5), 'rainfall': (50, 100)},
    'tomato': {'N': (60, 100), 'P': (40, 80), 'K': (30, 50), 'temperature': (18, 28), 'humidity': (60, 85), 'ph': (6.0, 7.0), 'rainfall': (60, 100)},
    'soybean': {'N': (40, 80), 'P': (35, 60), 'K': (30, 50), 'temperature': (20, 30), 'humidity': (50, 70), 'ph': (6.0, 6.8), 'rainfall': (50, 100)},
}

def generate_samples(crop, reqs, num_samples=1000):
    samples = []
    for _ in range(num_samples):
        sample = {
            'N': np.random.uniform(reqs['N'][0], reqs['N'][1]),
            'P': np.random.uniform(reqs['P'][0], reqs['P'][1]),
            'K': np.random.uniform(reqs['K'][0], reqs['K'][1]),
            'temperature': np.random.uniform(reqs['temperature'][0], reqs['temperature'][1]),
            'humidity': np.random.uniform(reqs['humidity'][0], reqs['humidity'][1]),
            'ph': np.random.uniform(reqs['ph'][0], reqs['ph'][1]),
            'rainfall': np.random.uniform(reqs['rainfall'][0], reqs['rainfall'][1]),
            'label': crop
        }
        samples.append(sample)
    return samples

if __name__ == "__main__":
    print("Generating enhanced crop recommendation dataset...")
    all_data = []
    for crop in crop_reqs.keys():
        all_data.extend(generate_samples(crop, crop_reqs[crop], num_samples=1200))
    
    df = pd.DataFrame(all_data)
    
    # Add a bit of random noise to make the dataset look more natural
    for col in ['N', 'P', 'K']:
        df[col] = df[col] + np.random.normal(0, 2, size=len(df))
        df[col] = df[col].clip(lower=0).round(0)
    
    for col in ['temperature', 'humidity', 'ph', 'rainfall']:
        df[col] = df[col] + np.random.normal(0, df[col].std() * 0.05, size=len(df))
        if col != 'ph':
            df[col] = df[col].clip(lower=0)

    df['ph'] = df['ph'].clip(lower=0, upper=14)
    
    # Round appropriately
    df['temperature'] = df['temperature'].round(2)
    df['humidity'] = df['humidity'].round(2)
    df['ph'] = df['ph'].round(2)
    df['rainfall'] = df['rainfall'].round(2)

    output_path = "enhanced_crop_recommendation.csv"
    df.to_csv(output_path, index=False)
    print(f"Generated {len(df)} rows across {len(crop_reqs)} crops.")
    print(f"Saved dataset to {output_path}")
