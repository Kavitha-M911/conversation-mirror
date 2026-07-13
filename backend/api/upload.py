"""
POST /upload
Accepts an audio file (mp3/wav/m4a), transcribes it with Whisper,
and returns the transcript text + timestamped segments.
Does NOT run analysis or save to DB - that happens in /analyze.
"""
import os
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException
import aiofiles

from services.whisper_service import transcribe_audio

router = APIRouter()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".mp4", ".webm"}
MAX_FILE_SIZE_MB = 50


@router.post("/upload")
async def upload_audio(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    temp_name = f"{uuid.uuid4().hex}{ext}"
    temp_path = os.path.join(UPLOAD_DIR, temp_name)

    size = 0
    async with aiofiles.open(temp_path, "wb") as out_file:
        while chunk := await file.read(1024 * 1024):
            size += len(chunk)
            if size > MAX_FILE_SIZE_MB * 1024 * 1024:
                await out_file.close()
                os.remove(temp_path)
                raise HTTPException(status_code=400, detail=f"File exceeds {MAX_FILE_SIZE_MB}MB limit.")
            await out_file.write(chunk)

    try:
        result = transcribe_audio(temp_path)
    except Exception as e:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"Transcription failed: {e}") from e
    finally:
        # Clean up the temp audio file after transcription
        if os.path.exists(temp_path):
            os.remove(temp_path)

    return {
        "transcript": result["text"],
        "segments": result["segments"],
    }
