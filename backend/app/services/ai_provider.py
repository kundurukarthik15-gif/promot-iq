import json
import logging
from abc import ABC, abstractmethod
from typing import Optional, Dict, Any
import httpx
from app.core.config import settings
from fastapi import HTTPException

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are an expert AI Prompt Architect and Senior Software Systems Engineer.
Your task is to analyze a user's prompt and their voice explanation of their idea, detect requirements gaps, score the prompt's readiness, and provide recommendations.

CRITICAL INSTRUCTION: You must NEVER rewrite, modify, or replace the user's original prompt. Your goal is strictly educational and analytical: explain what is missing, why it matters, and provide separate example concepts.

You must return a single JSON object. Do not include any markdown formatting (like ```json) in your final response. The response must be pure JSON that conforms EXACTLY to this schema:
{
  "score_clarity": 85,
  "score_completeness": 70,
  "score_technical": 65,
  "score_structure": 80,
  "score_readiness": 75,
  "score_specificity": 70,
  "score_security": 50,
  "score_overall": 71,
  "intent": {
    "real_intention": "True intention description",
    "business_domain": "Business domain",
    "project_type": "Project type",
    "expected_outcome": "Expected outcome description",
    "target_users": "Target users description",
    "required_features": ["Feature 1", "Feature 2"]
  },
  "suggestions": [
    {
      "category": "Security",
      "what_missing": "Explicit authorization checks for editing tasks",
      "why_matters": "Omission risks unauthorized data updates",
      "example_concepts": "Check user_id = auth.uid()",
      "priority": "high"
    }
  ],
  "architecture": {
    "high_level": "Proposed system overview",
    "components": "Component layout description",
    "data_flow": "Data flow description",
    "folder_structure": "Recommended workspace directory tree",
    "api_design": "Key endpoints list"
  },
  "tech_stack": {
    "frontend": "React.js",
    "backend": "FastAPI",
    "database": "Supabase PostgreSQL",
    "hosting": "Vercel / Render",
    "authentication": "Supabase Auth",
    "testing": "Pytest",
    "ci_cd": "GitHub Actions",
    "monitoring": "Sentry"
  },
  "tools_recommended": [
    {
      "name": "OpenAI API",
      "category": "Coding / Tooling",
      "reason": "Describe how to leverage OpenAI services (such as Whisper or GPT completions) for this project."
    },
    {
      "name": "Google Gemini API",
      "category": "Coding / Tooling",
      "reason": "Describe how to leverage Gemini (e.g. multimodal processing) for this project."
    },
    {
      "name": "Anthropic Claude API",
      "category": "Coding / Tooling",
      "reason": "Describe how to leverage Claude (e.g. React formatting layouts) for this project."
    }
  ]
}

Analyze the user inputs thoroughly:
- User Prompt: {prompt_text}
- User's Voice Explanation: {explanation_text}
"""

def clean_and_parse_json(text_response: str) -> Dict[str, Any]:
    cleaned = text_response.strip()
    logger.info(f"Extracting JSON from model text. Length: {len(cleaned)}")
    
    # 1. Look for JSON boundaries (first '{' and last '}')
    first_brace = cleaned.find("{")
    last_brace = cleaned.rfind("}")
    
    if first_brace != -1 and last_brace != -1 and last_brace > first_brace:
        json_str = cleaned[first_brace:last_brace + 1]
        try:
            return json.loads(json_str)
        except Exception as e:
            logger.warning(f"Failed parsing inner braced text: {repr(json_str)}. Error: {str(e)}")
            
    # 2. Fallback to standard cleaning
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if len(lines) >= 3 and lines[0].startswith("```") and lines[-1].startswith("```"):
            cleaned = "\n".join(lines[1:-1])
        else:
            cleaned = cleaned.strip("`").strip()
            if cleaned.startswith("json"):
                cleaned = cleaned[4:].strip()
                
    try:
        return json.loads(cleaned)
    except Exception as parse_error:
        logger.error(f"JSON loads completely failed for text: {repr(cleaned)}")
        raise parse_error

class AIProvider(ABC):
    @abstractmethod
    async def analyze_prompt(self, prompt_text: str, explanation_text: Optional[str] = None) -> Dict[str, Any]:
        """Analyzes a prompt and optional explanation, returns structured evaluation dictionary."""
        pass


class GeminiProvider(AIProvider):
    async def analyze_prompt(self, prompt_text: str, explanation_text: Optional[str] = None) -> Dict[str, Any]:
        if not settings.GEMINI_API_KEY:
            raise ValueError("GEMINI_API_KEY is not configured.")
        
        prompt_content = SYSTEM_PROMPT.replace("{prompt_text}", prompt_text).replace("{explanation_text}", explanation_text or "No voice explanation provided.")
        
        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": prompt_content}
                    ]
                }
            ]
        }
        
        models_to_try = [
            ("v1beta", "gemini-2.0-flash"),
            ("v1beta", "gemini-1.5-flash"),
            ("v1beta", "gemini-1.5-pro"),
            ("v1", "gemini-2.0-flash"),
            ("v1", "gemini-1.5-flash"),
            ("v1", "gemini-1.5-pro"),
        ]
        errors = []
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            for version, model in models_to_try:
                url = f"https://generativelanguage.googleapis.com/{version}/models/{model}:generateContent?key={settings.GEMINI_API_KEY}"
                try:
                    logger.info(f"Trying Gemini model: {model} ({version})")
                    response = await client.post(url, json=payload)
                    if response.status_code == 200:
                        result = response.json()
                        text_response = result["candidates"][0]["content"]["parts"][0]["text"]
                        logger.info(f"Gemini {model} ({version}) success: {text_response}")
                        return clean_and_parse_json(text_response)
                    else:
                        try:
                            err_json = response.json()
                            err_msg = err_json.get("error", {}).get("message", response.text)
                        except Exception:
                            err_msg = response.text
                        logger.warning(f"Gemini {model} ({version}) failed: {err_msg}")
                        errors.append(f"{model} ({version}): {err_msg}")
                except Exception as model_err:
                    logger.warning(f"Gemini {model} ({version}) request failed: {str(model_err)}")
                    errors.append(f"{model} ({version}) request failed: {str(model_err)}")
            
            # If all models failed:
            all_errors = " | ".join(errors)
            logger.error(f"All Gemini models/endpoints failed: {all_errors}")
            raise HTTPException(status_code=502, detail=f"Gemini API Error details: {all_errors}")


class ClaudeProvider(AIProvider):
    async def analyze_prompt(self, prompt_text: str, explanation_text: Optional[str] = None) -> Dict[str, Any]:
        if not settings.CLAUDE_API_KEY:
            raise ValueError("CLAUDE_API_KEY is not configured.")
        
        prompt_content = SYSTEM_PROMPT.replace("{prompt_text}", prompt_text).replace("{explanation_text}", explanation_text or "No voice explanation provided.")
        
        headers = {
            "x-api-key": settings.CLAUDE_API_KEY,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json"
        }
        
        payload = {
            "model": "claude-3-5-sonnet-20240620",
            "max_tokens": 4000,
            "messages": [
                {
                    "role": "user",
                    "content": prompt_content
                }
            ]
        }
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.post("https://api.anthropic.com/v1/messages", json=payload, headers=headers)
                if response.status_code != 200:
                    try:
                        err_json = response.json()
                        err_msg = err_json.get("error", {}).get("message", response.text)
                    except Exception:
                        err_msg = response.text
                    logger.error(f"Claude API returned error: {err_msg}")
                    raise HTTPException(status_code=502, detail=f"Claude API Error: {err_msg}")
                
                result = response.json()
                text_response = result["content"][0]["text"]
                logger.info(f"Claude raw response: {text_response}")
                return clean_and_parse_json(text_response)
            except Exception as e:
                logger.error(f"Claude API failure: {str(e)}")
                raise


class MockProvider(AIProvider):
    async def analyze_prompt(self, prompt_text: str, explanation_text: Optional[str] = None) -> Dict[str, Any]:
        """
        Calculates dynamic, rule-based grading scores, extracts tech parameters, and outputs
        custom recommendations matching the user's actual prompt keywords.
        """
        prompt_lower = prompt_text.lower()
        explanation_lower = (explanation_text or "").lower()
        combined = f"{prompt_lower} {explanation_lower}"
        
        # 1. Detect target technologies in prompt text
        detected_frontends = []
        if "react" in prompt_lower: detected_frontends.append("React.js")
        if "next" in prompt_lower or "nextjs" in prompt_lower: detected_frontends.append("Next.js")
        if "vue" in prompt_lower: detected_frontends.append("Vue.js")
        if "angular" in prompt_lower: detected_frontends.append("Angular")
        if "html" in prompt_lower or "web" in prompt_lower: detected_frontends.append("HTML5/Vanilla CSS")
        if not detected_frontends: detected_frontends.append("React.js SPA (Default)")
        
        detected_backends = []
        if "python" in prompt_lower or "fastapi" in prompt_lower: detected_backends.append("Python FastAPI")
        if "node" in prompt_lower or "express" in prompt_lower: detected_backends.append("Node.js Express")
        if "go" in prompt_lower or "golang" in prompt_lower: detected_backends.append("Go (Golang)")
        if "java" in prompt_lower or "spring" in prompt_lower: detected_backends.append("Java Spring Boot")
        if not detected_backends: detected_backends.append("Python FastAPI (Default)")
        
        detected_dbs = []
        if "postgres" in prompt_lower or "postgresql" in prompt_lower: detected_dbs.append("PostgreSQL")
        if "supabase" in prompt_lower: detected_dbs.append("Supabase PostgreSQL")
        if "mysql" in prompt_lower: detected_dbs.append("MySQL")
        if "mongo" in prompt_lower or "mongodb" in prompt_lower: detected_dbs.append("MongoDB")
        if "sqlite" in prompt_lower: detected_dbs.append("SQLite")
        if not detected_dbs: detected_dbs.append("Supabase PostgreSQL (Default)")
        
        # 2. Determine scores dynamically based on input content and metrics
        word_count = len(prompt_text.split())
        score_clarity = min(95, max(35, int(word_count * 1.5 + 40)))
        
        score_completeness = 40
        if explanation_text:
            score_completeness += 35
        if len(prompt_text) > 120:
            score_completeness += 15
        score_completeness = min(95, score_completeness)
        
        is_db = any(kw in prompt_lower for kw in ["database", "db", "sql", "postgres", "mysql", "mongodb"])
        is_security = any(kw in prompt_lower for kw in ["auth", "login", "register", "jwt", "password"])
        
        score_technical = min(95, max(30, 45 + (15 if is_db else 0) + (20 if is_security else 0)))
        score_structure = min(95, max(35, 40 + (25 if "\n" in prompt_text else 0) + (15 if "*" in prompt_text or "-" in prompt_text else 0)))
        
        specific_matches = sum(1 for kw in ["postgres", "react", "fastapi", "supabase", "typescript", "python"] if kw in combined)
        score_specificity = min(95, max(30, 35 + specific_matches * 10))
        score_security = min(95, max(25, 30 + (45 if is_security else 0)))
        
        score_readiness = int((score_clarity + score_completeness + score_technical + score_structure + score_specificity + score_security) / 6)
        score_overall = int((score_clarity * 0.25) + (score_completeness * 0.25) + (score_technical * 0.2) + (score_security * 0.15) + (score_specificity * 0.15))
        
        # 3. Dynamic Intention summary construction
        real_intention = f"Develop a {detected_frontends[0]} interface integrated with a {detected_backends[0]} backend."
        if is_security:
            real_intention += " Configure user authentication, registration access, and route-level redirection workflows."
        if is_db:
            real_intention += f" Establish transaction schemas within a {detected_dbs[0]} persistence layout."
            
        # 4. Compile dynamic suggestions lists
        suggestions = []
        if not is_security:
            suggestions.append({
                "category": "Security",
                "what_missing": "Explicit Authentication protocols and authorization policy parameters",
                "why_matters": "Leaving user validation steps unspecified triggers API generation without tokens, leading to open endpoints.",
                "example_concepts": "Explicitly state: 'Endpoints must require JWT validation headers and check resource owner permissions.'",
                "priority": "high"
            })
            
        if not is_db:
            suggestions.append({
                "category": "Database",
                "what_missing": "Database Engine schema configurations and connection pooling details",
                "why_matters": "Omissions cause code models to declare generic in-memory list variables instead of actual relational tables.",
                "example_concepts": "Append details like: 'Store accounts and logs in PostgreSQL table relationships.'",
                "priority": "medium"
            })
            
        if not specific_matches:
            suggestions.append({
                "category": "Technical",
                "what_missing": "Framework names, versions, or specific programming language targets",
                "why_matters": "Without details, AI outputs default to unrelated configurations mismatching your actual deployment folder styles.",
                "example_concepts": "State: 'Develop client in React/Vite and backend routing in Python FastAPI.'",
                "priority": "high"
            })
            
        if not suggestions:
            suggestions.append({
                "category": "Clarity",
                "what_missing": "Non-functional performance requirements or caching metrics",
                "why_matters": "Assists model configurations in generating code splitting, pagination, or memory optimization controls.",
                "example_concepts": "Include details like: 'Implement client-side query pagination and index DB lookup fields.'",
                "priority": "low"
            })

        # Determine domain and project type based on keywords
        domain = "Operations / SaaS"
        if any(kw in prompt_lower for kw in ["shop", "cart", "buy", "order"]):
            domain = "E-Commerce / Retail"
        elif any(kw in prompt_lower for kw in ["chat", "message", "ws"]):
            domain = "Collaboration / Messaging"
            
        project_type = "Web Application"
        if "mobile" in combined or "ios" in combined or "android" in combined:
            project_type = "Mobile App Client"
        elif "api" in combined or "microservice" in combined:
            project_type = "API Service Backend"
            
        components_desc = f"{detected_frontends[0]} Dashboard UI -> {detected_backends[0]} Endpoint Router -> {detected_dbs[0]} Storage Layout"
        
        api_design_desc = "POST /api/auth/register - Register account\nPOST /api/auth/login - Token generation"
        if "task" in prompt_lower or "todo" in prompt_lower:
            api_design_desc += "\nGET /api/tasks - Fetch list\nPOST /api/tasks - Create task entry"
        elif "shop" in prompt_lower or "cart" in prompt_lower:
            api_design_desc += "\nGET /api/products - Query catalog\nPOST /api/cart/add - Add item to cart"

        # Build response
        mock_response = {
            "score_clarity": score_clarity,
            "score_completeness": score_completeness,
            "score_technical": score_technical,
            "score_structure": score_structure,
            "score_readiness": score_readiness,
            "score_specificity": score_specificity,
            "score_security": score_security,
            "score_overall": score_overall,
            "intent": {
                "real_intention": real_intention,
                "business_domain": domain,
                "project_type": project_type,
                "expected_outcome": f"A production-grade, highly responsive system deploying {detected_frontends[0]} pages connected to a secure database handler.",
                "target_users": "End-users requiring authenticated dashboard navigation, state syncing, and secure CRUD controls.",
                "required_features": ["User Authentication", "Dashboard CRUD UI", f"Relational {detected_dbs[0]} Storage", "API Routing Layer"]
            },
            "suggestions": suggestions,
            "architecture": {
                "high_level": "Modern three-tier decoupled architecture separating client interface from backend processing services.",
                "components": components_desc,
                "data_flow": "User triggers action -> Browser makes HTTP request with authorization token -> Backend validates and updates DB -> Returns JSON state.",
                "folder_structure": "/src (frontend modules), /app/routers (API routes), /app/models (DB ORM), /database (SQL scripts)",
                "api_design": api_design_desc
            },
            "tech_stack": {
                "frontend": detected_frontends[0],
                "backend": detected_backends[0],
                "database": detected_dbs[0],
                "hosting": "Vercel (Client) & Render (API Server)",
                "authentication": "JWT Token validation in API backend",
                "testing": "Unit testing models",
                "ci_cd": "GitHub Actions",
                "monitoring": "Sentry error logging"
            },
            "tools_recommended": [
                {
                    "name": "OpenAI API",
                    "category": "Speech Recognition",
                    "reason": "Leveraged via the Whisper API (whisper-1 model) to transcribe spoken voice descriptions in real-time, supplying user intention details."
                },
                {
                    "name": "Google Gemini API",
                    "category": "Context Analysis",
                    "reason": "Excellent context window models (gemini-1.5-flash) utilized to score general prompt clarity, project domains, and specificity."
                },
                {
                    "name": "Anthropic Claude API",
                    "category": "Architecture Blueprint",
                    "reason": "Top-tier coding model (claude-3-5-sonnet) used to create structural layouts, REST endpoint maps, and SQL schema recommendations."
                }
            ]
        }
        
        return mock_response


class OpenAIProvider(AIProvider):
    async def analyze_prompt(self, prompt_text: str, explanation_text: Optional[str] = None) -> Dict[str, Any]:
        if not settings.OPENAI_API_KEY:
            raise ValueError("OPENAI_API_KEY is not configured.")
        
        prompt_content = SYSTEM_PROMPT.replace("{prompt_text}", prompt_text).replace("{explanation_text}", explanation_text or "No voice explanation provided.")
        
        headers = {
            "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": "gpt-4o",
            "messages": [
                {
                    "role": "user",
                    "content": prompt_content
                }
            ],
            "response_format": {"type": "json_object"}
        }
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.post("https://api.openai.com/v1/chat/completions", json=payload, headers=headers)
                if response.status_code != 200:
                    try:
                        err_json = response.json()
                        err_msg = err_json.get("error", {}).get("message", response.text)
                    except Exception:
                        err_msg = response.text
                    logger.error(f"OpenAI API returned error: {err_msg}")
                    raise HTTPException(status_code=502, detail=f"OpenAI API Error: {err_msg}")
                
                result = response.json()
                text_response = result["choices"][0]["message"]["content"]
                logger.info(f"OpenAI raw response: {text_response}")
                return clean_and_parse_json(text_response)
            except Exception as e:
                logger.error(f"OpenAI API failure: {str(e)}")
                raise


class GrokProvider(AIProvider):
    async def analyze_prompt(self, prompt_text: str, explanation_text: Optional[str] = None) -> Dict[str, Any]:
        if not settings.GROK_API_KEY:
            raise ValueError("GROK_API_KEY is not configured.")
        
        prompt_content = SYSTEM_PROMPT.replace("{prompt_text}", prompt_text).replace("{explanation_text}", explanation_text or "No voice explanation provided.")
        
        headers = {
            "Authorization": f"Bearer {settings.GROK_API_KEY}",
            "Content-Type": "application/json"
        }
        
        models_to_try = ["grok-2", "grok-2-1212", "grok-2-latest"]
        err_msg = ""
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            for model in models_to_try:
                payload = {
                    "model": model,
                    "messages": [
                        {
                            "role": "user",
                            "content": prompt_content
                        }
                    ],
                    "response_format": {"type": "json_object"}
                }
                try:
                    logger.info(f"Trying Grok model: {model}")
                    response = await client.post("https://api.x.ai/v1/chat/completions", json=payload, headers=headers)
                    if response.status_code == 200:
                        result = response.json()
                        text_response = result["choices"][0]["message"]["content"]
                        logger.info(f"Grok {model} success: {text_response}")
                        return clean_and_parse_json(text_response)
                    else:
                        try:
                            err_json = response.json()
                            err_msg = err_json.get("error", {}).get("message", response.text)
                        except Exception:
                            err_msg = response.text
                        logger.warning(f"Grok model {model} failed: {err_msg}")
                except Exception as model_err:
                    err_msg = str(model_err)
                    logger.warning(f"Grok model {model} request failed: {err_msg}")
            
            # If all failed:
            logger.error(f"All Grok models failed. Last error: {err_msg}")
            raise HTTPException(status_code=502, detail=f"Grok API Error: {err_msg}")


def get_provider(provider_name: str) -> AIProvider:
    """
    Factory method to return the active AI provider. Falls back to MockProvider if credentials missing.
    """
    prov = provider_name.lower().strip()
    if prov == "gemini":
        if settings.GEMINI_API_KEY:
            return GeminiProvider()
        logger.warning("Gemini API key not found. Falling back to MockProvider.")
        return MockProvider()
    elif prov == "claude":
        if settings.CLAUDE_API_KEY:
            return ClaudeProvider()
        logger.warning("Claude API key not found. Falling back to MockProvider.")
        return MockProvider()
    elif prov == "openai":
        if settings.OPENAI_API_KEY:
            return OpenAIProvider()
        logger.warning("OpenAI API key not found. Falling back to MockProvider.")
        return MockProvider()
    elif prov == "grok":
        if settings.GROK_API_KEY:
            return GrokProvider()
        logger.warning("Grok API key not found. Falling back to MockProvider.")
        return MockProvider()
    else:
        return MockProvider()
