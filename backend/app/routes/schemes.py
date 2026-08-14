from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models.scheme import GovernmentScheme
from backend.app.models.user import User
from backend.app.schemas.scheme_schema import SchemeCreate
from backend.app.auth import get_current_user


router = APIRouter(
    prefix="/schemes",
    tags=["Government Schemes"]
)


# ============================================================
# GET ALL GOVERNMENT SCHEMES
# ============================================================

@router.get("/")
def get_schemes(
    db: Session = Depends(get_db)
):

    schemes = (
        db.query(GovernmentScheme)
        .order_by(GovernmentScheme.scheme_id.asc())
        .all()
    )

    return [
        {
            "scheme_id": scheme.scheme_id,
            "scheme_name": scheme.scheme_name,
            "category": scheme.category,
            "description": scheme.description,
            "eligibility": scheme.eligibility,
            "benefits": scheme.benefits,
            "required_documents": scheme.required_documents,
            "official_link": scheme.official_link
        }
        for scheme in schemes
    ]


# ============================================================
# CREATE GOVERNMENT SCHEME
# ADMIN ONLY
# ============================================================

@router.post("/")
def create_scheme(
    data: SchemeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "Admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required."
        )

    new_scheme = GovernmentScheme(
        scheme_name=data.scheme_name,
        category=data.category,
        description=data.description,
        eligibility=data.eligibility,
        benefits=data.benefits,
        required_documents=data.required_documents,
        official_link=data.official_link
    )

    db.add(new_scheme)
    db.commit()
    db.refresh(new_scheme)

    return {
        "message": "Government scheme created successfully.",
        "scheme": {
            "scheme_id": new_scheme.scheme_id,
            "scheme_name": new_scheme.scheme_name,
            "category": new_scheme.category,
            "description": new_scheme.description,
            "eligibility": new_scheme.eligibility,
            "benefits": new_scheme.benefits,
            "required_documents": new_scheme.required_documents,
            "official_link": new_scheme.official_link
        }
    }


# ============================================================
# UPDATE GOVERNMENT SCHEME
# ADMIN ONLY
# ============================================================

@router.put("/{scheme_id}")
def update_scheme(
    scheme_id: int,
    data: SchemeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "Admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required."
        )

    scheme = (
        db.query(GovernmentScheme)
        .filter(
            GovernmentScheme.scheme_id == scheme_id
        )
        .first()
    )

    if not scheme:
        raise HTTPException(
            status_code=404,
            detail="Government scheme not found."
        )

    scheme.scheme_name = data.scheme_name
    scheme.category = data.category
    scheme.description = data.description
    scheme.eligibility = data.eligibility
    scheme.benefits = data.benefits
    scheme.required_documents = data.required_documents
    scheme.official_link = data.official_link

    db.commit()
    db.refresh(scheme)

    return {
        "message": "Government scheme updated successfully.",
        "scheme": {
            "scheme_id": scheme.scheme_id,
            "scheme_name": scheme.scheme_name,
            "category": scheme.category,
            "description": scheme.description,
            "eligibility": scheme.eligibility,
            "benefits": scheme.benefits,
            "required_documents": scheme.required_documents,
            "official_link": scheme.official_link
        }
    }


# ============================================================
# DELETE GOVERNMENT SCHEME
# ADMIN ONLY
# ============================================================

@router.delete("/{scheme_id}")
def delete_scheme(
    scheme_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "Admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required."
        )

    scheme = (
        db.query(GovernmentScheme)
        .filter(
            GovernmentScheme.scheme_id == scheme_id
        )
        .first()
    )

    if not scheme:
        raise HTTPException(
            status_code=404,
            detail="Government scheme not found."
        )

    db.delete(scheme)
    db.commit()

    return {
        "message": "Government scheme deleted successfully.",
        "scheme_id": scheme_id
    }