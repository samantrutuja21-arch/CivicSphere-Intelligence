from pydantic import BaseModel, EmailStr
from typing import Optional


# -----------------------------
# User Registration
# -----------------------------
class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    password: str
    address: str
    city: str
    state: str
    pincode: str


# -----------------------------
# User Login
# -----------------------------
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# -----------------------------
# OTP Verification
# -----------------------------
class VerifyOTP(BaseModel):
    email: EmailStr
    otp: str


# -----------------------------
# User Response
# -----------------------------
class UserResponse(BaseModel):
    user_id: int
    full_name: str
    email: EmailStr
    phone: str
    role: str
    email_verified: bool

    class Config:
        from_attributes = True

# -----------------------------
# OTP Verification Schema
# -----------------------------
class VerifyOTP(BaseModel):
    email: EmailStr
    otp: str

# -----------------------------
# User Login Schema
# -----------------------------
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None        