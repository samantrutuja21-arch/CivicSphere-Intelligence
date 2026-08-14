import joblib
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[3]

MODEL_PATH = BASE_DIR / "models" / "complaint_model.pkl"

category_model = joblib.load(MODEL_PATH)


def predict_category(complaint_text: str):
    prediction = category_model.predict([complaint_text])
    return prediction[0]