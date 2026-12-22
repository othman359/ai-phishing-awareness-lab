from sqlalchemy import Column, Integer, String, Text, Boolean, JSON
from backend.app.database import Base


class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(200), nullable=False)
    message_example = Column(Text, nullable=False)

    options = Column(JSON, nullable=False)
    correct_option = Column(String(10), nullable=False)

    explanation = Column(Text, nullable=False)
    category = Column(String(100), nullable=False)
    difficulty = Column(String(50), default="easy")
    language = Column(String(20), default="fr")

    is_active = Column(Boolean, default=True)
