
import json
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models.ai_scenario import AIScenario
from backend.app.security import get_current_admin
from backend.app.services.gemini_service import generate_scenario


router = APIRouter(
    prefix="/ai-message-lab",
    tags=["AI Message Lab"]
)


class ScenarioCreate(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    context: str
    message: str
    social_engineering_techniques: list[str]
    detection_clues: list[str]
    educational_explanation: str
    difficulty: Literal["beginner", "intermediate", "advanced"] = "beginner"


class ScenarioGenerationRequest(BaseModel):
    topic: str = Field(min_length=5, max_length=200)
    difficulty: Literal["beginner", "intermediate", "advanced"] = "beginner"


def scenario_to_dict(scenario):
    return {
        "id": scenario.id,
        "title": scenario.title,
        "context": scenario.context,
        "message": scenario.message,
        "social_engineering_techniques": json.loads(
            scenario.social_engineering_techniques
        ),
        "detection_clues": json.loads(scenario.detection_clues),
        "educational_explanation": scenario.educational_explanation,
        "difficulty": scenario.difficulty,
        "created_at": scenario.created_at
    }


@router.post("/scenarios", status_code=201)
def create_scenario(
    data: ScenarioCreate,
    db: Session = Depends(get_db),
    admin: str = Depends(get_current_admin)
):
    scenario = AIScenario(
        title=data.title,
        context=data.context,
        message=data.message,
        social_engineering_techniques=json.dumps(
            data.social_engineering_techniques,
            ensure_ascii=False
        ),
        detection_clues=json.dumps(
            data.detection_clues,
            ensure_ascii=False
        ),
        educational_explanation=data.educational_explanation,
        difficulty=data.difficulty
    )

    db.add(scenario)
    db.commit()
    db.refresh(scenario)

    return scenario_to_dict(scenario)


@router.get("/scenarios")
def get_scenarios(
    db: Session = Depends(get_db),
    admin: str = Depends(get_current_admin)
):
    scenarios = db.query(AIScenario).order_by(
        AIScenario.id.desc()
    ).all()

    return [scenario_to_dict(s) for s in scenarios]


@router.get("/scenarios/{scenario_id}")
def get_scenario(
    scenario_id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(get_current_admin)
):
    scenario = db.query(AIScenario).filter(
        AIScenario.id == scenario_id
    ).first()

    if not scenario:
        raise HTTPException(
            status_code=404,
            detail="Scénario introuvable"
        )

    return scenario_to_dict(scenario)


@router.post("/generate", status_code=201)
def generate_and_save_scenario(
    data: ScenarioGenerationRequest,
    db: Session = Depends(get_db),
    admin: str = Depends(get_current_admin)
):
    try:
        generated = generate_scenario(
            topic=data.topic,
            difficulty=data.difficulty
        )
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Erreur lors de la génération du scénario par Gemini."
        )

    try:
        scenario = AIScenario(
            title=generated.title,
            context=generated.context,
            message=generated.message,
            social_engineering_techniques=json.dumps(
                generated.social_engineering_techniques,
                ensure_ascii=False
            ),
            detection_clues=json.dumps(
                generated.detection_clues,
                ensure_ascii=False
            ),
            educational_explanation=generated.educational_explanation,
            difficulty=generated.difficulty
        )

        db.add(scenario)
        db.commit()
        db.refresh(scenario)

        return scenario_to_dict(scenario)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Erreur lors de l'enregistrement du scénario."
        )
