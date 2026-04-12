import pandas as pd
import os

url = 'https://raw.githubusercontent.com/arzzahid66/Optimizing_Agricultural_Production/master/Crop_recommendation.csv'
print('Downloading real Kaggle crop dataset...')
df = pd.read_csv(url)
print(f'Shape: {df.shape}')
print(f'Crops ({len(df["label"].unique())}): {sorted(df["label"].unique().tolist())}')
print(f'\nCrop counts:\n{df["label"].value_counts()}')

out_path = os.path.join(os.path.dirname(__file__), 'Crop_recommendation_kaggle.csv')
df.to_csv(out_path, index=False)
print(f'\nSaved to {out_path}')
