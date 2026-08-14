from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.auth import get_current_user
from backend.app.database import get_db
from backend.app.models.user import User
from backend.app.schemas.user_schema import ProfileUpdate


router = APIRouter(
    prefix="/profile",
    tags=["Profile"]
)


@router.get("/")
def get_profile(
    current_user: User = Depends(get_current_user)
):

    return {
        "user_id": current_user.user_id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "phone": current_user.phone,
        "address": current_user.address,
        "city": current_user.city,
        "state": current_user.state,
        "pincode": current_user.pincode,
        "role": current_user.role,
        "email_verified": current_user.email_verified
    }


@router.put("/")
def update_profile(
    data: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if data.full_name is not None:
        current_user.full_name = data.full_name

    if data.phone is not None:
        current_user.phone = data.phone

    if data.address is not None:
        current_user.address = data.address

    if data.city is not None:
        current_user.city = data.city

    if data.state is not None:
        current_user.state = data.state

    if data.pincode is not None:
        current_user.pincode = data.pincode

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Profile updated successfully.",
        "user": {
            "user_id": current_user.user_id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "phone": current_user.phone,
            "address": current_user.address,
            "city": current_user.city,
            "state": current_user.state,
            "pincode": current_user.pincode,
            "role": current_user.role,
            "email_verified": current_user.email_verified
        }
    }