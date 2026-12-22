
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func

from backend.app.database import Base


class AIScenario(Base):
    __tablename__ = "ai_scenarios"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(150), nullable=False)
    context = Column(Text, nullable=False)

    message = Column(Text, nullable=False)

    social_engineering_techniques = Column(Text, nullable=False)
    detection_clues = Column(Text, nullable=False)
    educational_explanation = Column(Text, nullable=False)

    difficulty = Column(String(30), default="beginner")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
