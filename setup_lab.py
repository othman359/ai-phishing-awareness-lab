"""Initialize local configuration and seed an empty quiz database."""
from pathlib import Path
import getpass
import secrets

from pwdlib import PasswordHash

root = Path(__file__).resolve().parent
env = root / ".env"
if not env.exists():
    print("Configuration initiale de l’administration")
    username = input("Nom administrateur [admin] ").strip() or "admin"
    if not username.replace("_", "").replace("-", "").isalnum():
        raise SystemExit("Utilisez uniquement des lettres, chiffres, tirets ou underscores.")
    password = getpass.getpass("Mot de passe administrateur (12 caractères minimum) : ")
    if len(password) < 12 or password != getpass.getpass("Confirmer le mot de passe : "):
        raise SystemExit("Mot de passe trop court ou confirmation incorrecte.")
    hashed = PasswordHash.recommended().hash(password)
    with env.open("x", encoding="utf-8") as file:
        file.write(
            f"JWT_SECRET_KEY={secrets.token_urlsafe(48)}\n"
            f"ADMIN_USERNAME={username}\n"
            f"ADMIN_PASSWORD_HASH={hashed}\n"
            "GEMINI_API_KEY=\n"
        )
    print("Configuration enregistrée dans .env")

from backend.app.main import app
from backend.app.database import SessionLocal
from backend.app.models.question import Question
from backend.app.services.seed_quiz import seed_questions

with SessionLocal() as db:
    has_questions = db.query(Question).filter(Question.is_active == True).first() is not None
if not has_questions:
    seed_questions()
