"""
SQLAlchemy ORM models for Conversation Mirror.
"""
from sqlalchemy import Column, Integer, String, Float, Text, DateTime, JSON
from sqlalchemy.sql import func
from database.db import Base


class Analysis(Base):
    """
    Stores one completed conversation analysis so that users
    can view history and track progress over time.
    """
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, default="default_user")  # simple single-user support
    title = Column(String, default="Untitled Conversation")
    source_type = Column(String, default="transcript")  # "transcript" or "audio"
    transcript = Column(Text, nullable=False)

    # ---- Scores (0-100) ----
    communication_score = Column(Float, default=0)
    confidence_score = Column(Float, default=0)
    clarity_score = Column(Float, default=0)
    empathy_score = Column(Float, default=0)
    professionalism_score = Column(Float, default=0)

    # ---- Metrics ----
    filler_word_count = Column(Integer, default=0)
    filler_words_breakdown = Column(JSON, default=dict)   # {"um": 4, "like": 6, ...}
    speaking_balance = Column(JSON, default=dict)          # {"You": 60, "Other": 40}
    estimated_interruptions = Column(Integer, default=0)

    # ---- Qualitative feedback ----
    strengths = Column(JSON, default=list)
    weaknesses = Column(JSON, default=list)
    suggestions = Column(JSON, default=list)
    motivational_summary = Column(Text, default="")

    # ---- Raw LLM JSON (kept for debugging / re-rendering) ----
    raw_analysis_json = Column(JSON, default=dict)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
