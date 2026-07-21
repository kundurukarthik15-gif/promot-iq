# PromptIQ - Production Deployment Guide

This guide provides step-by-step instructions for deploying your **PromptIQ** project to production: hosting the React frontend on **Vercel** and the FastAPI Python backend on **Render** (free/affordable hosting).

---

## 🌐 1. Deploying the Backend (FastAPI) to Render

Render is a popular platform for hosting Python backend servers directly from a GitHub repository.

### Step 1: Create a Render Account
1. Go to [Render](https://render.com/) and sign up (connect your GitHub account).

### Step 2: Create a New Web Service
1. Click **New +** in the top right and select **Web Service**.
2. Connect your GitHub repository (`PromotIQ`).
3. Set the following options:
   * **Name**: `promptiq-backend` (or a name of your choice)
   * **Region**: Choose a region closest to you
   * **Branch**: `main`
   * **Root Directory**: `backend` (Crucial! This tells Render to run commands inside the `backend` folder)
   * **Runtime**: `Python`

### Step 3: Configure Build and Start Commands
* **Build Command**: `pip install -r requirements.txt`
* **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

### Step 4: Add Environment Variables
Click on the **Advanced** button and add your environment variables under **Environment Variables**. Here is the complete list of variables you should configure on Render:

| Key | Description | Example / Recommended Value |
|---|---|---|
| `ENVIRONMENT` | System runtime environment | `production` |
| `PYTHON_VERSION` | Enforces modern Python runtime version (fixes pydantic-core compile error) | `3.11.8` |
| `DATABASE_URL` | PostgreSQL connection string for Supabase DB | `postgresql://postgres.[id]:[pwd]@aws-0-...pooler.supabase.com:5432/postgres?sslmode=require` (or leave empty to fallback to local SQLite) |
| `SUPABASE_URL` | Your Supabase project URL | `https://your-project-id.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase client access API Key | `eyJhbGciOiJIUzI1Ni...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase backend admin API Key | `eyJhbGciOiJIUzI1Ni...` |
| `JWT_SECRET` | Secret key to sign custom JWT tokens | Use a secure random string (e.g. `openssl rand -hex 32`) |
| `JWT_ALGORITHM` | Algorithm used for JWT encoding | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Session token lifespan in minutes | `1440` |
| `GEMINI_API_KEY` | Google Gemini developer API Key | `AIzaSy...` (optional, falls back to Mock provider if empty) |
| `CLAUDE_API_KEY` | Anthropic Claude developer API Key | `sk-ant-...` (optional, falls back to Gemini/Mock if empty) |
| `OPENAI_API_KEY` | OpenAI API Key for Whisper audio transcribing | `sk-proj-...` (optional, falls back to Mock text explanation if empty) |
| `DEFAULT_PROVIDER` | Default LLM used for analysis reports | `gemini` (or `claude` or `mock`) |

### Step 5: Deploy
Click **Create Web Service**. Render will build and launch your server. Once active, note the **Service URL** (e.g. `https://promptiq-backend.onrender.com`).

---

## 🎨 2. Deploying the Frontend to Vercel

Vercel is the recommended hosting platform for fast, single-page React frontend applications.

### Step 1: Create a Vercel Account
1. Go to [Vercel](https://vercel.com/) and sign up with your GitHub account.

### Step 2: Import Your Project
1. Click **Add New** -> **Project**.
2. Import your connected GitHub repository (`PromotIQ`).

### Step 3: Configure Project Settings
In the configuration screen, set the following parameters:
* **Project Name**: Change this field to a valid lowercase name (e.g. `promotiq` or `prompt-iq`).
  > [!IMPORTANT]
  > **Troubleshooting: Name Validation Error**
  > If Vercel displays the error: *"A Project name can only contain up to 100 lowercase letters, digits, and the characters '.', '_', and '-'."*, it is because the default repository name has spaces or capital letters (like `AI Promot`). Simply type `promotiq` in the **Project Name** input field at the top to resolve it.
* **Framework Preset**: `Vite` (Vercel should auto-detect this)
* **Root Directory**: `frontend` (Crucial! Tells Vercel to build from the `frontend` folder)
* **Build Command**: `npm run build`
* **Output Directory**: `dist`

### Step 4: Add the Environment Variable
Under **Environment Variables**, add the API endpoint pointing to your newly deployed Render backend:
* **Key**: `VITE_API_URL`
* **Value**: `https://your-backend-service-url.onrender.com` (Your Render Web Service URL)

### Step 5: Deploy
Click **Deploy**. Vercel will install your node packages, build the production bundle, and serve it on a free `.vercel.app` domain.

> [!WARNING]
> **Troubleshooting: "NOT_FOUND" 404 Error**
> If you load your deployed Vercel URL and get a **`NOT_FOUND`** screen, it means one of the following:
> 1. **Incorrect Root Directory**: You did not set the **Root Directory** option to `frontend` in your Vercel Project Settings (Step 3). Vercel is looking for build files in the root folder rather than inside `frontend`. Go to Vercel Settings, set **Root Directory** to `frontend`, save, and redeploy.
> 2. **Client-side Routing**: SPAs require rewrites. We have created a `vercel.json` file inside `frontend/` to rewrite all route requests back to `index.html`. Make sure you double-click `push_to_github.bat` to push this file to GitHub before redeploying.

---

## 🔗 3. CORS Backend Verification

Ensure the backend allows requests from your new Vercel domain:
1. In `backend/app/main.py` (around line 43), the `origins` array specifies which frontend domains can request the API.
2. If your Vercel domain is `https://promptiq.vercel.app`, ensure the array includes it, or set allowed headers as open (`allow_origins=["*"]`) for simple deployments.
