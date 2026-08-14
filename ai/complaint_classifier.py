import joblib
from pathlib import Path


# Project root
BASE_DIR = Path(__file__).resolve().parents[3]

# Trained model path
MODEL_PATH = BASE_DIR / "models" / "complaint_model.pkl"

# Load trained model
category_model = joblib.load(MODEL_PATH)


def predict_category(complaint_text: str):
    """
    Predict complaint category using trained ML model.
    """

    prediction = category_model.predict(
        [complaint_text]
    )[0]

    return prediction