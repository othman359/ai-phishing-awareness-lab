from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models.participant import Participant
from backend.app.security import get_current_admin

router = APIRouter(prefix="/participants", tags=["Participants"])


@router.post("/")
def create_participant(
    participant_code: str,
    consent_given: bool,
    db: Session = Depends(get_db),
    admin: str = Depends(get_current_admin)
):
    existing = db.query(Participant).filter(
        Participant.participant_code == participant_code
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Participant code already exists"
        )

    participant = Participant(
        participant_code=participant_code,
        consent_given=consent_given
    )

    db.add(participant)
    db.commit()
    db.refresh(participant)

    return {
        "message": "Participant created successfully",
        "participant_code": participant.participant_code,
        "consent_given": participant.consent_given
    }


@router.get("/")
def list_participants(db: Session = Depends(get_db), admin: str = Depends(get_current_admin)):
    participants = db.query(Participant).all()

    return [
        {
            "id": p.id,
            "participant_code": p.participant_code,
            "consent_given": p.consent_given,
            "created_at": p.created_at
        }
        for p in participants
    ]


@router.get("/stats")
def participant_stats(db: Session = Depends(get_db), admin: str = Depends(get_current_admin)):
    total = db.query(Participant).count()

    consented = db.query(Participant).filter(
        Participant.consent_given == True
    ).count()

    return {
        "total_participants": total,
        "consented_participants": consented,
        "consent_rate": round(consented / total * 100, 2) if total else 0
    }
