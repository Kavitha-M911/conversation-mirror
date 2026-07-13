"""
POST /analyze
Accepts a transcript (either pasted directly or returned from /upload),
runs it through the LLM analysis service, persists the result, and
returns the full structured analysis.
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.db import get_db
from database.models import Analysis
from services.llm_service import analyze_transcript

router = APIRouter()


class AnalyzeRequest(BaseModel):
    transcript: str = Field(..., min_length=10, description="Full conversation transcript")
    title: str = Field(default="Untitled Conversation")
    source_type: str = Field(default="transcript")  # "transcript" | "audio"
    conversation_mode: str = Field(
        default="interview",
        description="interview | meeting | presentation | relationship"
    )
    user_id: str = Field(default="default_user")


@router.post("/analyze")
def analyze(payload: AnalyzeRequest, db: Session = Depends(get_db)):
    if not payload.transcript.strip():
        raise HTTPException(status_code=400, detail="Transcript is empty.")

    result = analyze_transcript(payload.transcript, conversation_mode=payload.conversation_mode)

    analysis = Analysis(
        user_id=payload.user_id,
        title=payload.title,
        source_type=payload.source_type,
        transcript=payload.transcript,
        communication_score=result.get("communication_score", 0),
        confidence_score=result.get("confidence_score", 0),
        clarity_score=result.get("clarity_score", 0),
        empathy_score=result.get("empathy_score", 0),
        professionalism_score=result.get("professionalism_score", 0),
        filler_word_count=result.get("filler_word_count", 0),
        filler_words_breakdown=result.get("filler_words_breakdown", {}),
        speaking_balance=result.get("speaking_balance", {}),
        estimated_interruptions=result.get("estimated_interruptions", 0),
        strengths=result.get("strengths", []),
        weaknesses=result.get("weaknesses", []),
        suggestions=result.get("suggestions", []),
        motivational_summary=result.get("motivational_summary", ""),
        raw_analysis_json=result,
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    return {
        "id": analysis.id,
        "title": analysis.title,
        "created_at": analysis.created_at,
        **result,
    }
