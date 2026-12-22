
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models.question import Question
from backend.app.models.participant import Participant
from backend.app.models.quiz_attempt import QuizAttempt
from backend.app.models.quiz_answer import QuizAnswer
from backend.app.security import get_current_admin
from backend.app.participant_security import get_current_participant

router = APIRouter(prefix="/quiz", tags=["Quiz"])


class AnswerItem(BaseModel):
    question_id: int
    selected_option: str


class QuizSubmission(BaseModel):
    answers: list[AnswerItem]


# Recuperer les questions sans reveler les bonnes reponses
@router.get("/questions")
def get_questions(db: Session = Depends(get_db)):
    questions = db.query(Question).filter(
        Question.is_active == True
    ).all()

    return [
        {
            "id": q.id,
            "title": q.title,
            "message_example": q.message_example,
            "options": q.options,
            "category": q.category,
            "difficulty": q.difficulty,
            "language": q.language
        }
        for q in questions
    ]


# Envoyer et corriger les reponses
@router.post("/submit")
def submit_quiz(
    submission: QuizSubmission,
    db: Session = Depends(get_db),
    participant: Participant = Depends(get_current_participant)
):
    if not submission.answers:
        raise HTTPException(
            status_code=400,
            detail="No answers submitted"
        )

    question_ids = [a.question_id for a in submission.answers]

    if len(question_ids) != len(set(question_ids)):
        raise HTTPException(
            status_code=400,
            detail="Duplicate question answers are not allowed"
        )

    questions = db.query(Question).filter(
        Question.id.in_(question_ids),
        Question.is_active == True
    ).all()

    if len(questions) != len(question_ids):
        raise HTTPException(
            status_code=400,
            detail="One or more questions are invalid"
        )

    question_map = {q.id: q for q in questions}

    for answer in submission.answers:
        if answer.selected_option not in question_map[answer.question_id].options:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid option for question {answer.question_id}"
            )

    score = 0

    attempt = QuizAttempt(
        participant_id=participant.id,
        score=0,
        total_questions=len(submission.answers)
    )

    db.add(attempt)
    db.flush()

    for answer in submission.answers:
        question = question_map[answer.question_id]
        is_correct = answer.selected_option == question.correct_option

        if is_correct:
            score += 1

        db.add(
            QuizAnswer(
                attempt_id=attempt.id,
                question_id=question.id,
                selected_option=answer.selected_option,
                is_correct=is_correct
            )
        )

    attempt.score = score
    db.commit()
    db.refresh(attempt)

    return build_result(attempt, db)


def build_result(attempt, db):
    answers = db.query(QuizAnswer).filter(QuizAnswer.attempt_id == attempt.id).all()
    results = []
    for answer in answers:
        question = db.get(Question, answer.question_id)
        if question:
            results.append({
                "question_id": question.id,
                "title": question.title,
                "selected_option": answer.selected_option,
                "is_correct": answer.is_correct,
                "correct_option": question.correct_option,
                "explanation": question.explanation,
                "options": question.options
            })
    return {
        "message": "Quiz submitted successfully",
        "attempt_id": attempt.id,
        "score": attempt.score,
        "total_questions": attempt.total_questions,
        "percentage": round(attempt.score / attempt.total_questions * 100, 2) if attempt.total_questions else 0,
        "answers": results
    }


# Recuperer les resultats et les explications apres le quiz
@router.get("/results/{attempt_id}")
def get_quiz_result(
    attempt_id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(get_current_admin)
):
    attempt = db.query(QuizAttempt).filter(
        QuizAttempt.id == attempt_id
    ).first()

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Quiz attempt not found"
        )

    answers = db.query(QuizAnswer).filter(
        QuizAnswer.attempt_id == attempt_id
    ).all()

    results = []

    for answer in answers:
        question = db.query(Question).filter(
            Question.id == answer.question_id
        ).first()

        if not question:
            continue

        results.append({
            "question_id": question.id,
            "title": question.title,
            "selected_option": answer.selected_option,
            "is_correct": answer.is_correct,
            "correct_option": question.correct_option,
            "explanation": question.explanation,
            "options": question.options
        })

    return {
        "attempt_id": attempt.id,
        "score": attempt.score,
        "total_questions": attempt.total_questions,
        "percentage": round(
            attempt.score / attempt.total_questions * 100, 2
        ) if attempt.total_questions else 0,
        "answers": results
    }
