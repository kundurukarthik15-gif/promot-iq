from datetime import datetime, timedelta, timezone
from typing import Optional, Union, Dict, Any
from jose import jwt, JWTError
from passlib.context import CryptContext
from app.core.config import settings
from fastapi import HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer

# Password hashing configuration
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# OAuth2 scheme configures token endpoint
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login", auto_error=False)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a plain password against its hashed value."""
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    """Hashes a password using bcrypt."""
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Creates a JWT access token containing the payload."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str) -> Optional[dict]:
    """Decodes a custom JWT token."""
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        return payload
    except JWTError:
        return None

def decode_supabase_token(token: str) -> Optional[dict]:
    """
    Decodes a Supabase auth token using the Supabase JWT secret (if configured).
    Supabase signs tokens with its JWT Secret, which we load from config.
    """
    if not settings.SUPABASE_SERVICE_ROLE_KEY and not settings.JWT_SECRET:
        return None
    try:
        # Supabase uses HS256 and signs with JWT secret (often identical to JWT_SECRET or service role key in local builds)
        secret = settings.JWT_SECRET
        payload = jwt.decode(token, secret, algorithms=["HS256"], options={"verify_aud": False})
        return payload
    except JWTError:
        # Fallback to general decoding with different keys if needed
        return None

def get_current_user_id(token: str = Depends(oauth2_scheme)) -> str:
    """
    Extracts user_id (sub) from JWT token. Supports custom JWTs and Supabase tokens.
    """
    # For standalone single-page analyzer mode, bypass validation on mock token
    if not token or token == "mock-jwt-token-id":
        return "mock-user-uuid"

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Try custom JWT decoding first
    payload = decode_access_token(token)
    if not payload:
        # Fallback to Supabase token decoding
        payload = decode_supabase_token(token)
        
    if not payload:
        raise credentials_exception
        
    user_id: str = payload.get("sub")
    if not user_id:
        raise credentials_exception
        
    return user_id
