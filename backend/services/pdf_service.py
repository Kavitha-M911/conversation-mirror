"""
Generates a downloadable PDF report for a single analysis using ReportLab.
"""
import os
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, ListFlowable, ListItem
)

REPORT_DIR = os.getenv("REPORT_DIR", "./reports")
os.makedirs(REPORT_DIR, exist_ok=True)


def generate_pdf_report(analysis) -> str:
    """
    Build a PDF report for a given Analysis ORM object.
    Returns the absolute file path of the generated PDF.
    """
    file_path = os.path.join(REPORT_DIR, f"analysis_{analysis.id}.pdf")
    doc = SimpleDocTemplate(file_path, pagesize=letter,
                             topMargin=0.6 * inch, bottomMargin=0.6 * inch)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("TitleCustom", parent=styles["Title"], textColor=colors.HexColor("#4F46E5"))
    heading_style = ParagraphStyle("HeadingCustom", parent=styles["Heading2"], textColor=colors.HexColor("#4F46E5"))
    body = styles["BodyText"]

    story = []
    story.append(Paragraph("Conversation Mirror - Analysis Report", title_style))
    story.append(Paragraph(analysis.title or "Untitled Conversation", styles["Heading3"]))
    story.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}", body))
    story.append(Spacer(1, 16))

    # ---- Scores table ----
    score_data = [
        ["Metric", "Score (0-100)"],
        ["Communication", analysis.communication_score],
        ["Confidence", analysis.confidence_score],
        ["Clarity", analysis.clarity_score],
        ["Empathy", analysis.empathy_score],
        ["Professionalism", analysis.professionalism_score],
    ]
    table = Table(score_data, colWidths=[3 * inch, 2 * inch])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#4F46E5")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(table)
    story.append(Spacer(1, 16))

    story.append(Paragraph(f"Filler word count: {analysis.filler_word_count}", body))
    story.append(Paragraph(f"Estimated interruptions: {analysis.estimated_interruptions}", body))
    story.append(Paragraph(f"Speaking balance: {analysis.speaking_balance}", body))
    story.append(Spacer(1, 16))

    def bullet_list(title, items):
        story.append(Paragraph(title, heading_style))
        if items:
            story.append(ListFlowable(
                [ListItem(Paragraph(i, body)) for i in items],
                bulletType="bullet"
            ))
        story.append(Spacer(1, 12))

    bullet_list("Strengths", analysis.strengths or [])
    bullet_list("Areas for Improvement", analysis.weaknesses or [])
    bullet_list("Personalized Suggestions", analysis.suggestions or [])

    story.append(Paragraph("Motivational Summary", heading_style))
    story.append(Paragraph(analysis.motivational_summary or "", body))

    doc.build(story)
    return file_path
