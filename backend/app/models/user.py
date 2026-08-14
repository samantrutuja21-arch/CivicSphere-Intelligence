from sqlalchemy import Column, Integer, String, Boolean, Text, DateTime
from backend.app.database import Base


class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(100), nullable=False)

    email = Column(String(120), unique=True, nullable=False)

    phone = Column(String(15), nullable=False)

    password = Column(String(255), nullable=False)

    address = Column(Text)

    city = Column(String(100))

    state = Column(String(100))

    pincode = Column(String(10))

    role = Column(String(50), default="Citizen")

    email_verified = Column(Boolean, default=False)

    otp_code = Column(String(10))

    otp_expiry = Column(DateTime)

    last_login = Column(DateTime)

    profile_image = Column(Text)

    created_at = Column(DateTime)