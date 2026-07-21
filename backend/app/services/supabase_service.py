import os
import shutil
import logging
from typing import Optional
from supabase import create_client, Client
from app.core.config import settings

logger = logging.getLogger(__name__)

# Initialize Supabase client if configured
supabase_client: Optional[Client] = None
if settings.SUPABASE_URL and settings.SUPABASE_ANON_KEY:
    try:
        supabase_client = create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
    except Exception as e:
        logger.error(f"Failed to initialize Supabase client: {str(e)}")

# Ensure local fallback directories exist
LOCAL_STATIC_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "static")
LOCAL_AUDIO_DIR = os.path.join(LOCAL_STATIC_DIR, "audio")
LOCAL_REPORTS_DIR = os.path.join(LOCAL_STATIC_DIR, "reports")

os.makedirs(LOCAL_AUDIO_DIR, exist_ok=True)
os.makedirs(LOCAL_REPORTS_DIR, exist_ok=True)

async def upload_audio_file(file_path: str, file_name: str) -> str:
    """
    Uploads audio file to Supabase Storage (bucket: 'voice-files').
    Falls back to local static file storage if Supabase is not configured.
    """
    if supabase_client:
        try:
            # Open file and upload to bucket 'voice-files'
            with open(file_path, "rb") as file_data:
                bucket_name = "voice-files"
                # Check / create bucket if possible is handled on Supabase dashboard,
                # but we will attempt standard upload
                res = supabase_client.storage.from_(bucket_name).upload(
                    path=file_name,
                    file=file_data,
                    file_options={"content-type": "audio/mpeg"}
                )
                
                # Fetch public URL
                public_url = supabase_client.storage.from_(bucket_name).get_public_url(file_name)
                logger.info(f"Uploaded audio to Supabase Storage: {public_url}")
                return public_url
        except Exception as e:
            logger.error(f"Supabase storage upload failed: {str(e)}. Falling back to local storage.")
            
    # Local fallback
    dest_path = os.path.join(LOCAL_AUDIO_DIR, file_name)
    shutil.copy2(file_path, dest_path)
    local_url = f"http://localhost:{settings.PORT}/static/audio/{file_name}"
    logger.info(f"Saved audio locally: {local_url}")
    return local_url


async def upload_report_file(file_path: str, file_name: str, content_type: str = "application/pdf") -> str:
    """
    Uploads report (PDF, MD, JSON) to Supabase Storage (bucket: 'reports').
    Falls back to local static file storage if Supabase is not configured.
    """
    if supabase_client:
        try:
            with open(file_path, "rb") as file_data:
                bucket_name = "reports"
                res = supabase_client.storage.from_(bucket_name).upload(
                    path=file_name,
                    file=file_data,
                    file_options={"content-type": content_type}
                )
                
                public_url = supabase_client.storage.from_(bucket_name).get_public_url(file_name)
                logger.info(f"Uploaded report to Supabase Storage: {public_url}")
                return public_url
        except Exception as e:
            logger.error(f"Supabase storage report upload failed: {str(e)}. Falling back to local storage.")

    # Local fallback
    dest_path = os.path.join(LOCAL_REPORTS_DIR, file_name)
    shutil.copy2(file_path, dest_path)
    local_url = f"http://localhost:{settings.PORT}/static/reports/{file_name}"
    logger.info(f"Saved report locally: {local_url}")
    return local_url
