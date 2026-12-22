from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[3]
load_dotenv(BASE_DIR / ".env")
import os
import json
from typing import Literal

from google import genai
from google.genai import types
from pydantic import BaseModel, Field


class GeneratedScenario(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    context: str
    message: str
    social_engineering_techniques: list[str] = Field(min_length=1, max_length=5)
    detection_clues: list[str] = Field(min_length=2, max_length=8)
    educational_explanation: str
    difficulty: Literal["beginner", "intermediate", "advanced"]


def generate_scenario(
    topic: str,
    difficulty: str = "beginner"
) -> GeneratedScenario:

    api_key = os.getenv("GEMINI_API_KEY")
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    client = genai.Client(api_key=api_key)

    prompt = f"""
    Tu es un expert en sensibilisation à la cybersécurité.

    Génère un scénario pédagogique fictif pour apprendre à reconnaître
    les techniques d'ingénierie sociale.

    Thème : {topic}
    Difficulté : {difficulty}

    Contraintes de sécurité obligatoires :
    - Utilise uniquement des exemples fictifs.
    - N'inclus aucun lien réel ou cliquable.
    - Ne demande jamais de vrais mots de passe ou identifiants.
    - Ne fournis aucune instruction permettant de voler des identifiants.
    - Le message doit être clairement marqué comme un exemple fictif.
    - Explique les indices qui permettent de détecter la manipulation.
    - Le scénario doit être destiné à la sensibilisation défensive.

    Retourne un scénario complet respectant exactement le schéma demandé.
    """

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=GeneratedScenario,
            temperature=0.7
        )
    )

    if response.parsed is not None:
        if isinstance(response.parsed, GeneratedScenario):
            scenario = response.parsed
        else:
            scenario = GeneratedScenario.model_validate(response.parsed)
    else:
        scenario = GeneratedScenario.model_validate_json(response.text)

    # Le niveau demandé reste la référence.
    scenario.difficulty = difficulty

    return scenario
