"""
LLM-powered conversation analysis.

Primary provider: Google Gemini
Fallback provider: OpenAI
If neither API key is configured, a deterministic local heuristic analyzer
is used instead so the app remains fully demoable offline.
"""
import os
import re
import json
import logging
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger("llm_service")

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "gemini").lower()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

FILLER_WORDS = [
    "um", "uh", "like", "you know", "so", "actually", "basically",
    "literally", "i mean", "right", "okay so", "kind of", "sort of",
]

MODE_CONTEXT = {
    "interview": "This is a JOB INTERVIEW. Weight professionalism, clarity, and confidence heavily.",
    "meeting": "This is a WORK MEETING. Weight clarity, collaboration, and speaking balance heavily.",
    "presentation": "This is a PRESENTATION/PITCH. Weight confidence, clarity, and pacing heavily.",
    "relationship": "This is a PERSONAL/RELATIONSHIP conversation. Weight empathy and active listening heavily.",
}

ANALYSIS_PROMPT = """You are an expert communication coach analyzing a conversation transcript
(from an interview, meeting, presentation, or daily conversation).

Context: {mode_context}

Analyze the transcript below and return ONLY valid JSON (no markdown, no commentary)
matching EXACTLY this schema:

{{
  "communication_score": <int 0-100>,
  "confidence_score": <int 0-100>,
  "empathy_score": <int 0-100>,
  "clarity_score": <int 0-100>,
  "professionalism_score": <int 0-100>,
  "filler_word_count": <int>,
  "filler_words_breakdown": {{"um": <int>, "like": <int>, "...": <int>}},
  "speaking_balance": {{"Speaker A": <percent int>, "Speaker B": <percent int>}},
  "estimated_interruptions": <int>,
  "strengths": ["...", "...", "..."],
  "weaknesses": ["...", "...", "..."],
  "suggestions": ["...", "...", "...", "...", "..."],
  "motivational_summary": "..."
}}

Rules:
- Scores are integers from 0 to 100.
- Provide exactly 5 personalized improvement suggestions.
- Base speaking_balance on estimated proportion of words/turns per speaker; if only
  one speaker is identifiable, split remaining share as "Unknown".
- motivational_summary should be 2-3 encouraging but honest sentences.
- Be constructive, specific, and kind. This feedback is private and meant to help
  the user grow.

Transcript:
\"\"\"
{transcript}
\"\"\"
"""


def _extract_json(text: str) -> dict:
    """Strip markdown fences and parse the first JSON object found."""
    text = text.strip()
    text = re.sub(r"^```(json)?", "", text.strip())
    text = re.sub(r"```$", "", text.strip())
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        raise ValueError("No JSON object found in LLM response")
    return json.loads(match.group(0))


def _call_gemini(transcript: str, mode_context: str) -> dict:
    import google.generativeai as genai

    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel("gemini-1.5-flash")
    prompt = ANALYSIS_PROMPT.format(transcript=transcript, mode_context=mode_context)
    response = model.generate_content(prompt)
    return _extract_json(response.text)


def _call_openai(transcript: str, mode_context: str) -> dict:
    from openai import OpenAI

    client = OpenAI(api_key=OPENAI_API_KEY)
    prompt = ANALYSIS_PROMPT.format(transcript=transcript, mode_context=mode_context)
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a precise JSON-only API."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.4,
    )
    return _extract_json(response.choices[0].message.content)


def _local_heuristic_analysis(transcript: str) -> dict:
    """
    Deterministic, dependency-free fallback so the product works
    even with no LLM API key configured (useful for demos/testing).
    """
    words = re.findall(r"[a-zA-Z']+", transcript.lower())
    word_count = max(len(words), 1)

    breakdown = {}
    for fw in FILLER_WORDS:
        count = len(re.findall(r"\b" + re.escape(fw) + r"\b", transcript.lower()))
        if count:
            breakdown[fw] = count
    total_fillers = sum(breakdown.values())
    filler_ratio = total_fillers / word_count

    # crude speaker split based on "Speaker:" or "Name:" line prefixes
    speakers = re.findall(r"^([A-Za-z][A-Za-z0-9 ]{0,20}):", transcript, re.MULTILINE)
    if speakers:
        from collections import Counter
        counts = Counter(speakers)
        total = sum(counts.values())
        balance = {k: round(v / total * 100) for k, v in counts.items()}
    else:
        balance = {"Speaker A": 100}

    clarity = max(40, 100 - int(filler_ratio * 400))
    confidence = max(40, 100 - int(filler_ratio * 300))
    communication = int((clarity + confidence) / 2)

    return {
        "communication_score": communication,
        "confidence_score": confidence,
        "empathy_score": 70,
        "clarity_score": clarity,
        "professionalism_score": max(50, 100 - total_fillers),
        "filler_word_count": total_fillers,
        "filler_words_breakdown": breakdown,
        "speaking_balance": balance,
        "estimated_interruptions": 0,
        "strengths": [
            "Maintained a generally clear structure in the conversation.",
            "Stayed on topic throughout most of the discussion.",
        ],
        "weaknesses": [
            f"Used filler words ({total_fillers} instances), which can reduce perceived confidence.",
            "Consider adding more concrete examples to support key points.",
        ],
        "suggestions": [
            "Practice pausing silently instead of using filler words like 'um' or 'like'.",
            "Record yourself and review pacing weekly.",
            "Use the STAR method (Situation, Task, Action, Result) for structured answers.",
            "Actively summarize the other person's points to show empathy.",
            "Slow down slightly during key statements for emphasis.",
        ],
        "motivational_summary": (
            "You're building real self-awareness by reviewing your conversations - "
            "that's the hardest and most important step. Keep practicing consistently "
            "and these small adjustments will compound quickly."
        ),
        "_note": "Generated by local heuristic analyzer (no LLM API key configured).",
    }


def analyze_transcript(transcript: str, conversation_mode: str = "interview") -> dict:
    """
    Main entry point. Tries the configured provider first, falls back to the
    other provider, and finally to the local heuristic analyzer so the
    endpoint never hard-fails.

    conversation_mode: interview | meeting | presentation | relationship
    """
    mode_context = MODE_CONTEXT.get(conversation_mode, MODE_CONTEXT["interview"])

    providers = []
    if LLM_PROVIDER == "gemini":
        providers = [("gemini", _call_gemini), ("openai", _call_openai)]
    else:
        providers = [("openai", _call_openai), ("gemini", _call_gemini)]

    for name, fn in providers:
        key = GEMINI_API_KEY if name == "gemini" else OPENAI_API_KEY
        if not key:
            continue
        try:
            result = fn(transcript, mode_context)
            result["_provider"] = name
            result["_mode"] = conversation_mode
            return result
        except Exception as e:  # noqa: BLE001
            logger.warning("LLM provider %s failed: %s", name, e)
            continue

    logger.info("No LLM provider available/succeeded - using local heuristic analyzer.")
    result = _local_heuristic_analysis(transcript)
    result["_mode"] = conversation_mode
    return result
