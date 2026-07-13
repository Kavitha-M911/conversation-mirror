"""
Speech-to-text service using OpenAI Whisper (runs locally, no API key needed).

For lower resource environments, swap `openai-whisper` for `whisper.cpp` +
a Python binding (e.g. pywhispercpp) - the public transcribe() signature
below can stay identical, so no other code needs to change.
"""
import os
import functools
import whisper

WHISPER_MODEL_NAME = os.getenv("WHISPER_MODEL", "base")


@functools.lru_cache(maxsize=1)
def _get_model():
    """Load the Whisper model once and cache it in memory."""
    return whisper.load_model(WHISPER_MODEL_NAME)


def transcribe_audio(file_path: str) -> dict:
    """
    Transcribe an audio file to text.

    Returns:
        {
            "text": "full transcript ...",
            "segments": [ {"start": 0.0, "end": 3.2, "text": "..."}, ... ]
        }
    Segment timestamps are used later to estimate interruptions / pacing.
    """
    model = _get_model()
    result = model.transcribe(file_path, fp16=False)

    segments = [
        {"start": seg["start"], "end": seg["end"], "text": seg["text"].strip()}
        for seg in result.get("segments", [])
    ]

    return {"text": result["text"].strip(), "segments": segments}
