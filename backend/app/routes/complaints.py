from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import complaint
from backend.app.models.complaint import Complaint
from backend.app.models.user import User
from backend.app.auth import get_current_user

from backend.app.schemas.complaint_schema import (
    ComplaintCreate,
    ComplaintResponse,
    ComplaintTrackResponse,
    ComplaintStatusUpdate
)
from backend.app.ai.complaint_classifier import predict_category
from backend.app.ai.priority_predictor import predict_priority
from backend.app.ai.summarizer import generate_summary
from fastapi import UploadFile, File
import os
import shutil

def get_department(category: str):
    department_map = {
        "Water Supply": "Water Supply Department",
        "Roads": "Public Works Department",
        "Electrical": "Electricity & Street Lighting Department",
        "Sanitation": "Sanitation Department",
        "Drainage": "Drainage Department",
        "Parks & Garden": "Parks & Garden Department",
        "General": "General Civic Services Department"
    }

    return department_map.get(
        category,
        "General Civic Services Department"
    )


router = APIRouter(
    prefix="/complaints",
    tags=["Complaints"]
)




@router.post(
    "/register",
    response_model=ComplaintResponse
)
def register_complaint(
    complaint: ComplaintCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Generate Ticket Number
    ticket_number = (
        "CMP"
        + datetime.now().strftime("%Y%m%d%H%M%S")
    )

    # AI Prediction
    predicted_category = predict_category(complaint.description)
    predicted_priority = predict_priority(complaint.description)
    ai_summary = generate_summary(complaint.description)

    new_complaint = Complaint(
        ticket_number=ticket_number,
        user_id=current_user.user_id,
        title=complaint.title,
        description=complaint.description,
        category=predicted_category,
        department=get_department(predicted_category),
        priority=predicted_priority,
        summary=ai_summary,
        location=complaint.location,
        landmark=complaint.landmark,
        status="Pending"
    )

    db.add(new_complaint)
    db.commit()
    db.refresh(new_complaint)

    return new_complaint

@router.get(
    "/track/{ticket_number}",
    response_model=ComplaintTrackResponse
)
def track_complaint(
    ticket_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    complaint = (
        db.query(Complaint)
        .filter(
            Complaint.ticket_number == ticket_number,
            Complaint.user_id == current_user.user_id
        )
        .first()
    )

    if not complaint:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found."
        )

    return complaint

@router.get("/my-complaints")
def my_complaints(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    complaints = (
        db.query(Complaint)
        .filter(Complaint.user_id == current_user.user_id)
        .order_by(Complaint.created_at.desc())
        .all()
    )

    return complaints

@router.get(
    "/details/{complaint_id}",
    response_model=ComplaintTrackResponse
)
def complaint_details(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    complaint = (
        db.query(Complaint)
        .filter(
            Complaint.complaint_id == complaint_id,
            Complaint.user_id == current_user.user_id
        )
        .first()
    )

    if not complaint:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found."
        )

    return complaint

@router.put("/update-status/{complaint_id}")
def update_complaint_status(
    complaint_id: int,
    data: ComplaintStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role not in ["Admin", "Department"]:
        raise HTTPException(
            status_code=403,
            detail="Only Admin or Department users can update complaint status."
        )
    
    complaint = (
        db.query(Complaint)
        .filter(Complaint.complaint_id == complaint_id)
        .first()
    )

    if not complaint:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found."
        )

    complaint.status = data.status

    db.commit()
    db.refresh(complaint)

    return {
        "message": "Complaint status updated successfully.",
        "status": complaint.status
    }

@router.post("/upload-image/{complaint_id}")
def upload_image(
    complaint_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    complaint = (
        db.query(Complaint)
        .filter(
            Complaint.complaint_id == complaint_id,
            Complaint.user_id == current_user.user_id
        )
        .first()
    )

    if not complaint:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found."
        )

    # Allowed image types
    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "image/webp"
    ]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP images are allowed."
        )

    # Create upload directory
    upload_dir = "backend/uploads"

    if not os.path.exists(upload_dir):
        os.makedirs(upload_dir)

    # Create safe filename
    filename = (
        f"complaint_{complaint_id}_"
        f"{file.filename}"
    )

    file_path = os.path.join(
        upload_dir,
        filename
    )

    # Save image
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    # Store path in database
    complaint.image_path = file_path

    db.commit()
    db.refresh(complaint)

    return {
        "message": "Image uploaded successfully.",
        "complaint_id": complaint_id,
        "filename": filename,
        "path": file_path
    }