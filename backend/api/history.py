"""
GET /history
Returns a list of past analyses (most recent first) so the frontend can
render a history list and progress-over-time charts.
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from database.db import get_db
from database.models import Analysis

router = APIRouter()


@router.get("/history")
def get_history(
    user_id: str = Query(default="default_user"),
    limit: int = Query(default=50, le=200),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Analysis)
        .filter(Analysis.user_id == user_id)
        .order_by(desc(Analysis.created_at))
        .limit(limit)
        .all()
    )

    return [
        {
            "id": r.id,
            "title": r.title,
            "source_type": r.source_type,
            "created_at": r.created_at,
            "communication_score": r.communication_score,
            "confidence_score": r.confidence_score,
            "clarity_score": r.clarity_score,
            "empathy_score": r.empathy_score,
            "professionalism_score": r.professionalism_score,
            "filler_word_count": r.filler_word_count,
            "speaking_balance": r.speaking_balance,
            "estimated_interruptions": r.estimated_interruptions,
            "strengths": r.strengths,
            "weaknesses": r.weaknesses,
            "suggestions": r.suggestions,
            "motivational_summary": r.motivational_summary,
        }
        for r in rows
    ]
