from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    ENVIRONMENT: str = "development"
    PORT: int = 8000
    
    # Database Configuration
    # Fallback to sqlite if database_url not set (allows running out of the box in mock mode)
    DATABASE_URL: str = "sqlite:///./sql_app.db"
    
    # Supabase Credentials
    SUPABASE_URL: Optional[str] = None
    SUPABASE_ANON_KEY: Optional[str] = None
    SUPABASE_SERVICE_ROLE_KEY: Optional[str] = None
    
    # JWT Configurations
    JWT_SECRET: str = "super-secret-jwt-signing-key-for-local-development"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    
    # AI API Keys
    GEMINI_API_KEY: Optional[str] = None
    CLAUDE_API_KEY: Optional[str] = None
    OPENAI_API_KEY: Optional[str] = None
    GROK_API_KEY: Optional[str] = None
    
    # Service Configuration
    DEFAULT_PROVIDER: str = "mock" # options: gemini, claude, mock
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

# Override database_url protocol to be postgresql:// (from supabase/render pooler format) if needed
settings = Settings()

# Post-load adjustment: SQLAlchemy doesn't support postgres:// prefix (standard on some hosting), requires postgresql://
if settings.DATABASE_URL.startswith("postgres://"):
    settings.DATABASE_URL = settings.DATABASE_URL.replace("postgres://", "postgresql://", 1)
