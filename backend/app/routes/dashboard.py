from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session


from backend.app.database import get_db
from backend.app.models.complaint import Complaint
from backend.app.models.user import User
from backend.app.auth import get_current_user

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/citizen")
def citizen_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    total = (
        db.query(Complaint)
        .filter(Complaint.user_id == current_user.user_id)
        .count()
    )

    pending = (
        db.query(Complaint)
        .filter(
            Complaint.user_id == current_user.user_id,
            Complaint.status == "Pending"
        )
        .count()
    )

    in_progress = (
        db.query(Complaint)
        .filter(
            Complaint.user_id == current_user.user_id,
            Complaint.status == "In Progress"
        )
        .count()
    )

    resolved = (
        db.query(Complaint)
        .filter(
            Complaint.user_id == current_user.user_id,
            Complaint.status == "Resolved"
        )
        .count()
    )

    return {
        "total_complaints": total,
        "pending": pending,
        "in_progress": in_progress,
        "resolved": resolved
    }