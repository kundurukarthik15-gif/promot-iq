# PromptIQ - Standalone Prompt Analyzer Platform

PromptIQ is a production-ready developer utility tool that helps optimize and refine LLM prompts without automatic input rewrites. By combining written inputs with voice descriptions, the system grades prompt readiness across multiple dimensions, exposes missing technical/security details, suggests concrete enhancement concepts, and outlines tailored architecture plans.

The platform is designed as a **standalone, single-page utility tool** with zero login friction, a spacious top-to-bottom analysis workspace, and built-in typography sizing controls.

---

## 🚀 Key Features

* **Spacious Top-to-Bottom Layout**: Prompts can be entered into a full-width console at the top, while the detailed multi-tab report loads horizontally below.
* **Pre-Authenticated Session**: Bypasses auth pages completely. The frontend initializes with a default developer profile and authorizes database calls automatically.
* **Text Sizing System**: Quick cycle accessibility controls in the header allow toggling font sizes between Normal (18px), Large (20px), and Extra Large (22px) across the entire interface.
* **Multimodal Inputs**: Supports written prompts paired with recorded voice explanations (transcribed via Whisper STT).

---

## 🛠️ Tech Stack

* **Frontend Client**: React.js (Vite) + Tailwind CSS (Light/Dark themes) + Axios + Chart.js
* **Backend API Server**: Python FastAPI + SQLAlchemy ORM (SQLite/PostgreSQL compatible)
* **Database**: SQLite (Local development) & Supabase PostgreSQL compatible
* **AI Provider Engines**: Google Gemini API, Anthropic Claude API, and OpenAI Whisper Speech-To-Text

---

## 📂 Folder Structure

```
/
├── database/
│   └── schema.sql                # SQL schema for tables, triggers, and indices
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py         # App configurations
│   │   │   ├── database.py       # Session connection database handler
│   │   │   └── security.py       # Authentication bypass and JWT helpers
│   │   ├── models/
│   │   │   └── models.py         # SQLAlchemy DB models (prompts, analyses)
│   │   ├── schemas/
│   │   │   └── schemas.py        # Pydantic validation schemas
│   │   ├── services/
│   │   │   ├── ai_provider.py    # Gemini, Claude, and Mock engines
│   │   │   ├── whisper_service.py# OpenAI Whisper API speech transcriber
│   │   │   └── supabase_service.py# Audio file storage manager
│   │   └── routers/
│   │       ├── auth.py           # User profile fallbacks and details
│   │       ├── prompts.py        # Workspace analyzer API
│   │       └── reports.py        # PDF exports creator using ReportLab
│   │   ├── main.py               # Main FastAPI entry point
│   ├── requirements.txt          # Python dependencies
│   └── .env.example              # Sample template environment configurations
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── layout/
    │   │       └── Layout.jsx    # Clean top navigation bar layout
    │   ├── contexts/
    │   │   ├── AuthContext.jsx   # Pre-authenticated context state
    │   │   └── ThemeContext.jsx  # Dark mode and font size class toggler
    │   ├── services/
    │   │   └── api.js            # Axios client with auth interceptors
    │   ├── pages/
    │   │   └── PromptAnalyzer.jsx# Single page prompt evaluation console
    │   ├── App.jsx               # Standalone route configuration
    │   ├── main.jsx              # Vite entry script loading DOM roots
    │   └── index.css             # Tailwind base styles and font scale configurations
    ├── tailwind.config.js        # Tailwind custom colors & themes configuration
    ├── postcss.config.js         # PostCSS configuration file
    ├── vite.config.js            # Vite build parameters
    ├── package.json              # Client libraries configurations
    └── index.html                # Outfits typography and main canvas HTML entry
```

---

## 🛠️ Local Installation

### 1. Backend Server Setup
1. Enter the `/backend` folder:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
5. Edit `.env` to include your API keys (or leave them empty to run in **Mock fallback mode**).
6. Launch the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *The documentation is available on [http://localhost:8000/docs](http://localhost:8000/docs).*

### 2. Frontend Client Setup
1. In a new terminal, navigate to `/frontend`:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open your browser to [http://localhost:5173](http://localhost:5173).
