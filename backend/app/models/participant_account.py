from sqlalchemy import Column, ForeignKey, Integer, String
from backend.app.database import Base


class ParticipantAccount(Base):
    __tablename__ = "participant_accounts"

    participant_id = Column(
        Integer, ForeignKey("participants.id"), primary_key=True
    )
    password_hash = Column(String(255), nullable=False)
