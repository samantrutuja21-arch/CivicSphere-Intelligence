from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models.user import User
from backend.app.schemas.user_schema import (
    UserRegister,
    VerifyOTP,
    UserLogin
)
from backend.app.auth import (
    hash_password,
    verify_password,
    create_access_token
)
from backend.app.services.email_service import (
    generate_otp,
    send_otp_email
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post("/register")
def register(user: UserRegister, db: Session = Depends(get_db)):
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user.email).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered."
        )

    # Generate OTP
    otp = generate_otp()

    # Create new user
    new_user = User(
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        password=hash_password(user.password),
        address=user.address,
        city=user.city,
        state=user.state,
        pincode=user.pincode,
        role="Citizen",
        email_verified=False,
        otp_code=otp,
        otp_expiry=datetime.utcnow() + timedelta(minutes=10)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    email_sent = send_otp_email(user.email, otp)

    return {
        "message": "Registration successful. OTP sent to your email." if email_sent else "Registration successful, but OTP email could not be sent.",
        "user_id": new_user.user_id
    }

@router.post("/verify-otp")
def verify_otp(data: VerifyOTP, db: Session = Depends(get_db)):

    user = db.query(User).filter(User.email == data.email).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    # Check if email is already verified
    if user.email_verified:
        return {
            "message": "Email is already verified."
        }

    # Check OTP
    if user.otp_code != data.otp:
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP."
        )

    # Check OTP expiry
    if datetime.utcnow() > user.otp_expiry:
        raise HTTPException(
            status_code=400,
            detail="OTP has expired."
        )

    # Mark email as verified
    user.email_verified = True
    user.otp_code = None
    user.otp_expiry = None

    db.commit()

    return {
        "message": "Email verified successfully."
    }

@router.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):

    # Find user
    db_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if not db_user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    # Check email verification
    if not db_user.email_verified:
        raise HTTPException(
            status_code=400,
            detail="Please verify your email first."
        )

    # Verify password
    if not verify_password(user.password, db_user.password):
        raise HTTPException(
            status_code=400,
            detail="Incorrect password."
        )

    # Create JWT Token
    access_token = create_access_token(
    data={
        "user_id": db_user.user_id,
        "sub": db_user.email,
        "role": db_user.role
    }
)

    return {
        "message": "Login successful.",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "user_id": db_user.user_id,
            "full_name": db_user.full_name,
            "email": db_user.email,
            "role": db_user.role
        }
    }