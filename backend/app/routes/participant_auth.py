import re
import secrets
from collections import deque
from threading import Lock
from time import monotonic

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models.participant import Participant
from backend.app.models.participant_account import ParticipantAccount
from backend.app.participant_security import create_participant_token, get_current_participant
from backend.app.security import password_hasher, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(prefix="/participant-auth", tags=["Participant authentication"])
_dummy_hash = password_hasher.hash(secrets.token_urlsafe(32))
_attempts = {}
_lock = Lock()


class Credentials(BaseModel):
    participant_code: str
    password: str


class Registration(Credentials):
    consent_given: bool


def throttle(request: Request):
    # Local, per-process protection. Use a shared rate limiter in production.
    key = request.client.host if request.client else "unknown"
    now = monotonic()
    with _lock:
        if len(_attempts) >= 4096 and key not in _attempts:
            for old_key in list(_attempts):
                if not _attempts[old_key] or _attempts[old_key][-1] <= now - 60:
                    del _attempts[old_key]
            if len(_attempts) >= 4096:
                raise HTTPException(status_code=429, detail="Réessayez plus tard.")
        history = _attempts.setdefault(key, deque())
        while history and history[0] <= now - 60:
            history.popleft()
        if len(history) >= 20:
            raise HTTPException(
                status_code=429, detail="Trop de tentatives. Réessayez dans une minute.",
                headers={"Retry-After": "60"},
            )
        history.append(now)


def session_response(participant: Participant):
    return {
        "access_token": create_participant_token(participant.id),
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "participant_code": participant.participant_code,
    }


@router.post("/register", status_code=201)
def register(data: Registration, request: Request, db: Session = Depends(get_db)):
    throttle(request)
    code = data.participant_code.strip()
    if not re.fullmatch(r"[A-Za-z0-9._-]{3,50}", code):
        raise HTTPException(status_code=400, detail="Code invalide (3 à 50 lettres, chiffres, points, tirets ou underscores).")
    if not 12 <= len(data.password) <= 128:
        raise HTTPException(status_code=400, detail="Le mot de passe doit contenir 12 à 128 caractères.")
    if not data.consent_given:
        raise HTTPException(status_code=400, detail="Votre consentement est nécessaire.")
    if db.query(Participant).filter(Participant.participant_code == code).first():
        raise HTTPException(status_code=409, detail="Ce code existe déjà. Utilisez votre compte ou un nouveau code.")
    participant = Participant(participant_code=code, consent_given=True)
    try:
        db.add(participant)
        db.flush()
        db.add(ParticipantAccount(participant_id=participant.id, password_hash=password_hasher.hash(data.password)))
        db.commit()
        db.refresh(participant)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Ce code existe déjà.")
    return session_response(participant)


@router.post("/login")
def login(data: Credentials, request: Request, db: Session = Depends(get_db)):
    throttle(request)
    code = data.participant_code.strip()
    if len(code) > 50 or not 1 <= len(data.password) <= 128:
        raise HTTPException(status_code=401, detail="Code ou mot de passe incorrect.")
    row = (
        db.query(Participant, ParticipantAccount)
        .join(ParticipantAccount, ParticipantAccount.participant_id == Participant.id)
        .filter(Participant.participant_code == code, Participant.consent_given.is_(True))
        .first()
    )
    verified = password_hasher.verify(data.password, row[1].password_hash if row else _dummy_hash)
    if not row or not verified:
        raise HTTPException(status_code=401, detail="Code ou mot de passe incorrect.")
    return session_response(row[0])


@router.get("/me")
def me(participant: Participant = Depends(get_current_participant)):
    return {"participant_code": participant.participant_code}
