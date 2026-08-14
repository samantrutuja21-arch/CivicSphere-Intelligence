from fastapi import APIRouter
from pydantic import BaseModel

from backend.app.ai.complaint_classifier import predict_category

router = APIRouter(
    prefix="/ai",
    tags=["AI"]
)


class ComplaintInput(BaseModel):
    complaint: str


@router.post("/predict-category")
def predict(data: ComplaintInput):

    category = predict_category(data.complaint)

    return {
        "complaint": data.complaint,
        "predicted_category": category
    }