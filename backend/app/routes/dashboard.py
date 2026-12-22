
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.security import get_current_admin
from backend.app.database import get_db
from backend.app.models.participant import Participant
from backend.app.models.quiz_attempt import QuizAttempt
from backend.app.models.quiz_answer import QuizAnswer
from backend.app.models.question import Question

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
def dashboard_stats(
    db: Session = Depends(get_db),
    admin: str = Depends(get_current_admin)
):

    # Statistiques des participants
    total_participants = db.query(Participant).count()

    consented_participants = db.query(Participant).filter(
        Participant.consent_given == True
    ).count()

    # Statistiques des quiz
    attempts = db.query(QuizAttempt).all()
    total_attempts = len(attempts)

    if total_attempts:
        average_score = sum(
            (attempt.score / attempt.total_questions) * 100
            for attempt in attempts
            if attempt.total_questions > 0
        ) / total_attempts
    else:
        average_score = 0

    # Statistiques des réponses
    total_answers = db.query(QuizAnswer).count()

    correct_answers = db.query(QuizAnswer).filter(
        QuizAnswer.is_correct == True
    ).count()

    incorrect_answers = total_answers - correct_answers

    success_rate = (
        correct_answers / total_answers * 100
        if total_answers else 0
    )

    # Résultats par catégorie
    answers_by_category = (
        db.query(
            Question.category,
            QuizAnswer.is_correct
        )
        .join(QuizAnswer, Question.id == QuizAnswer.question_id)
        .all()
    )

    categories = {}

    for category, is_correct in answers_by_category:
        if category not in categories:
            categories[category] = {
                "total": 0,
                "correct": 0,
                "incorrect": 0
            }

        categories[category]["total"] += 1

        if is_correct:
            categories[category]["correct"] += 1
        else:
            categories[category]["incorrect"] += 1

    category_stats = []

    for category, values in categories.items():
        category_stats.append({
            "category": category,
            "total_answers": values["total"],
            "correct_answers": values["correct"],
            "incorrect_answers": values["incorrect"],
            "success_rate": round(
                values["correct"] / values["total"] * 100, 2
            )
        })

    category_stats.sort(
        key=lambda item: item["incorrect_answers"],
        reverse=True
    )

    return {
        "participants": {
            "total": total_participants,
            "consented": consented_participants
        },
        "quiz": {
            "total_attempts": total_attempts,
            "average_score": round(average_score, 2)
        },
        "answers": {
            "total": total_answers,
            "correct": correct_answers,
            "incorrect": incorrect_answers,
            "success_rate": round(success_rate, 2)
        },
        "categories": category_stats
    }
