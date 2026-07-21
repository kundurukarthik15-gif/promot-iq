from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import os
import logging

from app.core.config import settings
# Import routers
from app.routers import prompts

# Setup logging configurations
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[logging.StreamHandler()]
)
logger = logging.getLogger(__name__)

# Database initialization disabled for stateless deployment

# Instantiate FastAPI application
app = FastAPI(
    title="AI Prompt Intelligence Platform API",
    description="SaaS Backend API for prompt evaluation, scores, suggestions, and voice transcriptions.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS Middleware
# Allows development with localhost React clients and production with Vercel/any clients
origins = [
    "http://localhost:5173",  # Vite dev server
    "http://localhost:3000",  # Standard React server
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
]

is_prod = os.getenv("ENVIRONMENT") == "production"

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if is_prod else origins,
    allow_credentials=False if is_prod else True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure local static directory exists and mount it to serve uploaded files locally (when Supabase is offline)
static_dir_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static")
os.makedirs(static_dir_path, exist_ok=True)
app.mount("/static", StaticFiles(directory=static_dir_path), name="static")

# Mount API Routers
app.include_router(prompts.router)

# Root Index Endpoint
@app.get("/", tags=["System"])
def read_root():
    """System welcome and routing indices."""
    return {
        "message": "Welcome to the AI Prompt Intelligence Platform API Server.",
        "documentation": "/docs",
        "health": "/health"
    }

# Health Check Endpoint
@app.get("/health", tags=["System"])
def health_check():
    """System health check endpoint."""
    return {
        "status": "healthy",
        "environment": settings.ENVIRONMENT,
        "database": "disabled (stateless mode)",
        "default_provider": settings.DEFAULT_PROVIDER
    }

# Global HTTP Exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global server exception occurred: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please contact system administrators."}
    )
