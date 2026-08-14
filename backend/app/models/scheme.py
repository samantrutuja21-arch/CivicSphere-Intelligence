from sqlalchemy import Column, Integer, String, Text

from backend.app.database import Base


class GovernmentScheme(Base):
    __tablename__ = "government_schemes"

    scheme_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    scheme_name = Column(
        String(200),
        nullable=False
    )

    category = Column(
        String(100),
        nullable=True
    )

    description = Column(
        Text,
        nullable=True
    )

    eligibility = Column(
        Text,
        nullable=True
    )

    benefits = Column(
        Text,
        nullable=True
    )

    required_documents = Column(
        Text,
        nullable=True
    )

    official_link = Column(
        Text,
        nullable=True
    )