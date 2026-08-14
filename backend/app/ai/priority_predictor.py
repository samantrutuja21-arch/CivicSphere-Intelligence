import joblib
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[3]

MODEL_PATH = BASE_DIR / "models" / "priority_model.pkl"

priority_model = joblib.load(MODEL_PATH)


def predict_priority(complaint_text: str):
    prediction = priority_model.predict([complaint_text])
    return prediction[0]