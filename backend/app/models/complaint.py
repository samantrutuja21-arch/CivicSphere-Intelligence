from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func

from backend.app.database import Base


class Complaint(Base):
    __tablename__ = "complaints"

    complaint_id = Column(Integer, primary_key=True, index=True)

    ticket_number = Column(String(30), unique=True, nullable=False)

    user_id = Column(Integer, ForeignKey("users.user_id"))

    title = Column(String(200), nullable=False)

    description = Column(Text, nullable=False)

    category = Column(String(100), nullable=True)

    department = Column(String(100), nullable=True)

    priority = Column(String(50), default="Medium")

    summary = Column(Text, nullable=True)

    location = Column(String(255), nullable=False)

    landmark = Column(String(255), nullable=True)

    image_path = Column(String(255), nullable=True)

    status = Column(String(50), default="Pending")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )