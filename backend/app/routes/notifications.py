from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models.user import User
from backend.app.models.complaint import Complaint
from backend.app.auth import get_current_user

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


@router.get("/")
def get_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    complaints = (
        db.query(Complaint)
        .filter(Complaint.user_id == current_user.user_id)
        .order_by(Complaint.updated_at.desc())
        .all()
    )

    notifications = []

    for complaint in complaints:

        # Complaint registered notification
        notifications.append({
            "title": "Complaint Registered",
            "message": (
                f"Your complaint '{complaint.title}' "
                f"has been registered successfully."
            ),
            "ticket_number": complaint.ticket_number,
            "status": complaint.status
        })

        # Status-based notification
        if complaint.status == "In Progress":
            notifications.append({
                "title": "Complaint In Progress",
                "message": (
                    f"Your complaint '{complaint.title}' "
                    f"is currently being processed."
                ),
                "ticket_number": complaint.ticket_number,
                "status": complaint.status
            })

        elif complaint.status == "Resolved":
            notifications.append({
                "title": "Complaint Resolved",
                "message": (
                    f"Your complaint '{complaint.title}' "
                    f"has been resolved."
                ),
                "ticket_number": complaint.ticket_number,
                "status": complaint.status
            })

    return {
        "notifications": notifications,
        "total": len(notifications)
    }