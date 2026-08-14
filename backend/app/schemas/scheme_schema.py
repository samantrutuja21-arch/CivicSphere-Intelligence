from pydantic import BaseModel
from typing import Optional


# ==========================================
# CREATE GOVERNMENT SCHEME
# ==========================================

class SchemeCreate(BaseModel):

    scheme_name: str

    category: Optional[str] = None

    description: Optional[str] = None

    eligibility: Optional[str] = None

    benefits: Optional[str] = None

    required_documents: Optional[str] = None

    official_link: Optional[str] = None


# ==========================================
# UPDATE GOVERNMENT SCHEME
# ==========================================

class SchemeUpdate(BaseModel):

    scheme_name: Optional[str] = None

    category: Optional[str] = None

    description: Optional[str] = None

    eligibility: Optional[str] = None

    benefits: Optional[str] = None

    required_documents: Optional[str] = None

    official_link: Optional[str] = None