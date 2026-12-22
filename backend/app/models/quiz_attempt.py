from sqlalchemy import Column, Integer, ForeignKey, DateTime
from sqlalchemy.sql import func

from backend.app.database import Base


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)

    participant_id = Column(
        Integer,
        ForeignKey("participants.id"),
        nullable=False
    )

    score = Column(Integer, default=0)
    total_questions = Column(Integer, nullable=False)

    completed_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
