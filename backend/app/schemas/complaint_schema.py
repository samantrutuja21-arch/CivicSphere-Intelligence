from datetime import datetime
from typing import Optional

from pydantic import BaseModel


# -----------------------------
# Complaint Registration Schema
# -----------------------------
class ComplaintCreate(BaseModel):
    title: str
    description: str
    location: str
    landmark: Optional[str] = None


# -----------------------------
# Complaint Response Schema
# -----------------------------
class ComplaintResponse(BaseModel):
    complaint_id: int
    ticket_number: str
    title: str
    description: str
    location: str
    landmark: Optional[str]
    status: str

    class Config:
        from_attributes = True

# -----------------------------
# Complaint Tracking Response
# -----------------------------
from datetime import datetime
from typing import Optional

from pydantic import BaseModel


# -----------------------------
# Complaint Registration Schema
# -----------------------------
class ComplaintCreate(BaseModel):
    title: str
    description: str
    location: str
    landmark: Optional[str] = None


# -----------------------------
# Complaint Response Schema
# -----------------------------
class ComplaintResponse(BaseModel):
    complaint_id: int
    ticket_number: str
    title: str
    description: str

    category: str | None = None
    department: str | None = None
    priority: str | None = None
    summary: str | None = None

    location: str
    landmark: str | None = None

    status: str

    class Config:
        from_attributes = True

# -----------------------------
# Complaint Tracking Response
# -----------------------------
class ComplaintTrackResponse(BaseModel):
    ticket_number: str
    title: str
    description: str
    category: str | None = None
    department: str | None = None
    priority: str
    status: str
    location: str
    landmark: str | None = None
    created_at: datetime

    class Config:
        from_attributes = True

# -----------------------------
# Update Complaint Status
# -----------------------------
class ComplaintStatusUpdate(BaseModel):
    status: str                
