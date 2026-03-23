"""
Deprecated utility.

Dummy model generation has been intentionally removed.
Use real model files from:
  - ml_models/crop_recomendation/
  - ml_models/yield_prediction/
  - ml_models/plant_disease/
"""


def create_all_dummy_models():
    raise RuntimeError(
        "Dummy model generation is disabled. Integrate real models from the ml_models folder instead."
    )


if __name__ == "__main__":
    create_all_dummy_models()
