from sqlalchemy import Column, Integer, String, Boolean, ForeignKey

from backend.app.database import Base


class QuizAnswer(Base):
    __tablename__ = "quiz_answers"

    id = Column(Integer, primary_key=True, index=True)

    attempt_id = Column(
        Integer,
        ForeignKey("quiz_attempts.id"),
        nullable=False
    )

    question_id = Column(
        Integer,
        ForeignKey("questions.id"),
        nullable=False
    )

    selected_option = Column(String(10), nullable=False)
    is_correct = Column(Boolean, nullable=False)
