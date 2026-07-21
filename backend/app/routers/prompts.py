from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from typing import Optional, List, Dict, Any
import uuid
import os
import shutil
import logging
from datetime import datetime

from app.core.config import settings
from app.schemas.schemas import (
    AnalysisDetailResponse, 
    PromptCompareRequest, 
    PromptCompareResponse
)
from app.services.ai_provider import get_provider
from app.services.whisper_service import transcribe_audio
from app.services.supabase_service import upload_audio_file

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/prompts", tags=["Prompts Analysis"])

@router.post("/analyze", response_model=AnalysisDetailResponse)
async def analyze_prompt(
    original_prompt: str = Form(...),
    explanation_text: Optional[str] = Form(None),
    voice_file: Optional[UploadFile] = File(None),
    provider: Optional[str] = Form(None)
):
    """
    Main analysis workspace. Accepts a prompt string, an optional text explanation,
    and/or an uploaded audio recording. Transcribes speech via Whisper, retrieves
    AI scoring suggestions, and returns the response without persisting to a database.
    """
    logger.info(f"Analyzing prompt using provider {provider}")
    
    audio_url = None
    transcription = explanation_text or ""
    
    # 1. Handle Voice File Upload and Speech-To-Text
    if voice_file:
        # Create temp folder for processing
        temp_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "temp")
        os.makedirs(temp_dir, exist_ok=True)
        
        file_ext = os.path.splitext(voice_file.filename)[1]
        if not file_ext:
            file_ext = ".mp3" # default fallback extension
            
        temp_filename = f"{uuid.uuid4()}{file_ext}"
        temp_filepath = os.path.join(temp_dir, temp_filename)
        
        try:
            # Save file locally first for Whisper API processing
            with open(temp_filepath, "wb") as buffer:
                shutil.copyfileobj(voice_file.file, buffer)
            
            # Transcribe audio using Whisper
            logger.info("Sending audio to Whisper STT service...")
            voice_transcription = await transcribe_audio(temp_filepath)
            
            # Append transcription to explanation text
            if transcription:
                transcription += f" | [Voice transcript]: {voice_transcription}"
            else:
                transcription = voice_transcription
                
            # Upload recording to Supabase Storage
            logger.info("Uploading audio file to Storage bucket...")
            audio_url = await upload_audio_file(temp_filepath, temp_filename)
            
        except Exception as e:
            logger.error(f"Error handling voice upload: {str(e)}")
            raise HTTPException(status_code=500, detail=f"Audio processing error: {str(e)}")
        finally:
            # Clean up temp file
            if os.path.exists(temp_filepath):
                os.remove(temp_filepath)

    # 2. Select and Try AI Providers in a Fallback Chain
    primary_choice = (provider or settings.DEFAULT_PROVIDER or "gemini").lower().strip()
    
    providers_to_try = [primary_choice]
    if primary_choice == "gemini":
        providers_to_try.extend(["grok", "claude", "openai"])
    elif primary_choice == "claude":
        providers_to_try.extend(["grok", "gemini", "openai"])
    elif primary_choice == "openai":
        providers_to_try.extend(["grok", "gemini", "claude"])
    elif primary_choice == "grok":
        providers_to_try.extend(["gemini", "claude", "openai"])

    ai_data = None
    successful_provider = None
    errors_list = []
    
    for prov in providers_to_try:
        try:
            logger.info(f"Attempting AI prompt analysis with provider: {prov}")
            if prov == "gemini" and not settings.GEMINI_API_KEY:
                logger.info("Gemini key is missing. Skipping in fallback chain.")
                errors_list.append("Gemini: API Key missing in configuration.")
                continue
            if prov == "claude" and not settings.CLAUDE_API_KEY:
                logger.info("Claude key is missing. Skipping in fallback chain.")
                errors_list.append("Claude: API Key missing in configuration.")
                continue
            if prov == "openai" and not settings.OPENAI_API_KEY:
                logger.info("OpenAI key is missing. Skipping in fallback chain.")
                errors_list.append("OpenAI: API Key missing in configuration.")
                continue
            if prov == "grok" and not settings.GROK_API_KEY:
                logger.info("Grok key is missing. Skipping in fallback chain.")
                errors_list.append("Grok: API Key missing in configuration.")
                continue
                
            ai_engine = get_provider(prov)
            ai_data = await ai_engine.analyze_prompt(original_prompt, transcription)
            successful_provider = prov
            logger.info(f"Successfully completed prompt analysis using provider: {prov}")
            break
        except Exception as e:
            errors_list.append(f"{prov.upper()} error: {str(e)}")
            import traceback
            try:
                error_log_path = r"c:\Users\karth\OneDrive\Desktop\KARTHIK15\AI Promot\backend\error_log.txt"
                with open(error_log_path, "a", encoding="utf-8") as err_file:
                    err_file.write(f"\n--- Error for {prov} ---\n")
                    err_file.write(traceback.format_exc())
            except Exception as log_err:
                logger.error(f"Failed to write to error_log.txt: {str(log_err)}")
            logger.exception(f"AI Provider {prov} failed evaluation. Shifting to next provider in fallback chain...")

    if not ai_data:
        joined_errors = " | ".join(errors_list)
        logger.warning(f"All configured AI providers failed. Falling back to MockProvider. Original errors: {joined_errors}")
        try:
            ai_engine = get_provider("mock")
            ai_data = await ai_engine.analyze_prompt(original_prompt, transcription)
            successful_provider = "mock"
        except Exception as mock_err:
            logger.error(f"MockProvider also failed during fallback execution: {str(mock_err)}")
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY, 
                detail=f"AI Prompt evaluation failed. Details: {joined_errors} | Mock error: {str(mock_err)}"
            )

    model_name = "Gemini-1.5-Flash" if successful_provider == "gemini" else ("Claude-3.5-Sonnet" if successful_provider == "claude" else ("GPT-4o" if successful_provider == "openai" else ("Grok-2" if successful_provider == "grok" else "LocalRuleEngine")))

    # Prepare Suggestions Response list
    suggestions_res = []
    for sug in ai_data.get("suggestions", []):
        suggestions_res.append({
            "id": str(uuid.uuid4()),
            "analysis_id": "mock-analysis-id",
            "created_at": datetime.utcnow(),
            "category": sug.get("category", "General"),
            "what_missing": sug.get("what_missing", ""),
            "why_matters": sug.get("why_matters", ""),
            "example_concepts": sug.get("example_concepts", ""),
            "priority": sug.get("priority", "medium").lower()
        })

    response_data = {
        "id": str(uuid.uuid4()),
        "prompt_id": str(uuid.uuid4()),
        "created_at": datetime.utcnow(),
        "provider": successful_provider,
        "model_name": model_name,
        "score_clarity": ai_data.get("score_clarity", 50),
        "score_completeness": ai_data.get("score_completeness", 50),
        "score_technical": ai_data.get("score_technical", 50),
        "score_structure": ai_data.get("score_structure", 50),
        "score_readiness": ai_data.get("score_readiness", 50),
        "score_specificity": ai_data.get("score_specificity", 50),
        "score_security": ai_data.get("score_security", 50),
        "score_overall": ai_data.get("score_overall", 50),
        "intent_json": ai_data.get("intent", {}),
        "architecture_json": ai_data.get("architecture", {}),
        "tech_stack_json": ai_data.get("tech_stack", {}),
        "tools_recommended": ai_data.get("tools_recommended", []),
        "suggestions": suggestions_res,
        "prompt": {
            "id": "mock-prompt-id",
            "user_id": "mock-user-uuid",
            "original_prompt": original_prompt,
            "explanation_text": transcription if transcription else None,
            "audio_url": audio_url,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
    }

    return response_data


@router.get("/history", response_model=List[AnalysisDetailResponse])
def get_prompt_history():
    """
    Returns an empty list for prompt history in stateless mode.
    """
    return []


@router.get("/{prompt_id}", response_model=AnalysisDetailResponse)
def get_prompt_analysis(prompt_id: str):
    """
    Stateless mode does not store analysis details.
    """
    raise HTTPException(status_code=404, detail="Prompt analysis record not found in stateless mode.")


@router.post("/compare", response_model=PromptCompareResponse)
async def compare_prompts(request: PromptCompareRequest):
    """
    Stateless mode does not support comparative history.
    """
    raise HTTPException(status_code=400, detail="Comparison not supported in stateless mode.")
