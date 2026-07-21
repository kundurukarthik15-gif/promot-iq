from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- AUTH & USER SCHEMAS ---

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None

class UserCreate(UserBase):
    password: str = Field(min_length=6, description="Password must be at least 6 characters long")

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    tier: Optional[str] = None # 'free', 'premium', 'enterprise'

class UserResponse(UserBase):
    id: str
    role: str
    tier: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    user_id: Optional[str] = None


# --- PROMPT SCHEMAS ---

class PromptBase(BaseModel):
    original_prompt: str
    explanation_text: Optional[str] = None

class PromptCreate(PromptBase):
    audio_url: Optional[str] = None

class PromptResponse(PromptBase):
    id: str
    user_id: str
    audio_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# --- SUGGESTION SCHEMAS ---

class SuggestionBase(BaseModel):
    category: str
    what_missing: str
    why_matters: str
    example_concepts: str
    priority: str # 'low', 'medium', 'high'

class SuggestionResponse(SuggestionBase):
    id: str
    analysis_id: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- ANALYSIS SCHEMAS ---

class AnalysisBase(BaseModel):
    model_config = {
        "protected_namespaces": ()
    }

    provider: str
    model_name: str
    score_clarity: int
    score_completeness: int
    score_technical: int
    score_structure: int
    score_readiness: int
    score_specificity: int
    score_security: int
    score_overall: int
    intent_json: Dict[str, Any]
    architecture_json: Dict[str, Any]
    tech_stack_json: Dict[str, Any]
    tools_recommended: List[Any]

class AnalysisResponse(AnalysisBase):
    id: str
    prompt_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class AnalysisDetailResponse(AnalysisResponse):
    suggestions: List[SuggestionResponse] = []
    prompt: Optional[PromptResponse] = None

    class Config:
        from_attributes = True


# --- REPORT SCHEMAS ---

class ReportResponse(BaseModel):
    id: str
    prompt_id: str
    file_url: str
    file_type: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- COMPARISON SCHEMAS ---

class PromptCompareRequest(BaseModel):
    prompt_id_a: str
    prompt_id_b: str

class PromptCompareResponse(BaseModel):
    prompt_a: PromptResponse
    prompt_b: PromptResponse
    score_a: int
    score_b: int
    diff_analysis: str
    improvement_summary: str


# --- ADMIN SCHEMAS ---

class DashboardStats(BaseModel):
    total_users: int
    total_prompts: int
    total_analyses: int
    free_tier_count: int
    premium_tier_count: int
    enterprise_tier_count: int
    provider_distribution: Dict[str, int]
