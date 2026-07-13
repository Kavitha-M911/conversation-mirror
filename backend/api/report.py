"""
GET /report/{analysis_id}
Generates (or reuses) a PDF report for a saved analysis and streams it
back to the client as a downloadable file.
"""
import os
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from database.db import get_db
from database.models import Analysis
from services.pdf_service import generate_pdf_report

router = APIRouter()


@router.get("/report/{analysis_id}")
def get_report(analysis_id: int, db: Session = Depends(get_db)):
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found.")

    file_path = generate_pdf_report(analysis)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=500, detail="Failed to generate report.")

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=f"conversation_mirror_report_{analysis_id}.pdf",
    )
