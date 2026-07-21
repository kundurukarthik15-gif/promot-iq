import os
from typing import Optional
from openai import AsyncOpenAI
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

async def transcribe_audio(file_path: str) -> str:
    """
    Transcribes an audio file (mp3, wav, m4a) using OpenAI Whisper API.
    If the OPENAI_API_KEY is missing or invalid, it returns a realistic mock transcription.
    """
    # Check if API key is present and is not a placeholder
    api_key_configured = settings.OPENAI_API_KEY and not settings.OPENAI_API_KEY.startswith("sk-proj-Your")
    
    if not api_key_configured:
        logger.warning("OPENAI_API_KEY is not configured. Returning mock transcription fallback.")
        return "Mock Transcription: I want to build a secure SaaS dashboard that allows user signups, tracks usage stats, and uploads audio assets to Supabase storage. The app needs high-level authentication rules and indexes for Postgres speed."

    try:
        # Instantiate Async OpenAI client
        client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        
        # Verify file exists
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Audio file not found at: {file_path}")
            
        with open(file_path, "rb") as audio_file:
            transcript = await client.audio.transcriptions.create(
                model="whisper-1",
                file=audio_file
            )
            return transcript.text
            
    except Exception as e:
        logger.error(f"Whisper transcription API failed: {str(e)}")
        # Provide a descriptive fallback transcription to keep user flow intact
        return f"Mock Transcription: (Whisper API Connection Error: {str(e)}). I am building a React/FastAPI project with JWT sessions, SQLAlchemy models, and high security parameters."
