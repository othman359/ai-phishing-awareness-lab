from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models.participant import Participant
from backend.app.models.participant_account import ParticipantAccount
from backend.app.security import (
    ACCESS_TOKEN_EXPIRE_MINUTES, JWT_ALGORITHM, JWT_SECRET_KEY, bearer_scheme,
)


def create_participant_token(participant_id: int) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {
            "sub": str(participant_id),
            "role": "participant",
            "iat": now,
            "exp": now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        },
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM,
    )


def get_current_participant(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Participant:
    denied = HTTPException(
        status_code=401,
        detail="Session participant invalide ou expirée.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            credentials.credentials, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM],
            options={"require": ["sub", "exp", "role"]},
        )
        if payload["role"] != "participant":
            raise denied
        participant_id = int(payload["sub"])
    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise denied
    participant = (
        db.query(Participant)
        .join(ParticipantAccount, ParticipantAccount.participant_id == Participant.id)
        .filter(Participant.id == participant_id, Participant.consent_given.is_(True))
        .first()
    )
    if participant is None:
        raise denied
    return participant
