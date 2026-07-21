# AI Prompt Intelligence Platform - Deployment & Integration Requirements

To connect this platform to active live services, you must provision and configure the API keys and Supabase assets detailed below.

---

## 1. External AI Service Credentials

You will need to procure API keys from the respective providers and input them into your `.env` configuration file inside `/backend`:

| Environment Variable | Provider | Purpose | How to Obtain |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Google AI Studio | Powers prompt clarity scoring, component definitions, and technical evaluations | [Google AI Studio Console](https://aistudio.google.com/) |
| `CLAUDE_API_KEY` | Anthropic Console | Evaluates completeness suggestions and lists architectural folder blueprints | [Anthropic Developer Portal](https://console.anthropic.com/) |
| `OPENAI_API_KEY` | OpenAI Platform | Powers the Whisper API to transcribe speech audio recordings (`whisper-1`) | [OpenAI API Keys dashboard](https://platform.openai.com/api-keys) |

---

## 2. Supabase Project Setup

Create a new project in the [Supabase Dashboard](https://supabase.com/). Once provisioned, navigate to **Project Settings > API** to collect:
* `SUPABASE_URL` (e.g., `https://omxrtz...supabase.co`)
* `SUPABASE_ANON_KEY` (Public anonymous token)
* `SUPABASE_SERVICE_ROLE_KEY` (Private service role key)
* **PostgreSQL Connection String**: Under **Database > Connection String > URI** (use the Transaction pooler connection on port `5432` for `DATABASE_URL` in backend configurations).

---

## 3. Database Schema Provisioning

You must run the SQL commands found in `/database/schema.sql` to prepare the database.
1. In your Supabase Dashboard, click on **SQL Editor** in the left sidebar.
2. Click **New Query**.
3. Copy the entire contents of the `/database/schema.sql` file and paste them into the editor.
4. Click **Run** (or `Ctrl + Enter`).

### Synchronized Auth Triggers
The SQL script installs a trigger function `public.handle_new_user()`. When a user registers via Supabase Auth (or email logins), their public details are automatically mirrored into the `profiles` table. You do not need to manually create profiles rows.

---

## 4. Storage Buckets Configuration

The platform uploads audio recordings and report exports directly to Supabase Storage. You must create two buckets:

### Bucket A: `voice-files`
* **Name**: `voice-files` (must match exactly)
* **Public**: **Enabled** (Toggle "Make bucket public". This generates open URLs that are readable by the audio players).
* **Upload limits**: Set max file size to `25MB`.

### Bucket B: `reports`
* **Name**: `reports` (must match exactly)
* **Public**: **Enabled** (Allows users to click and download generated report PDFs/Markdown summaries).
* **Allowed MIME types**: `application/pdf`, `text/markdown`, `application/json`.

---

## 5. Local Setup Verification

While you are setting up these credentials, the system will operate using **Offline fallbacks**:
* If `DEFAULT_PROVIDER=mock` is set, or if API keys are missing, the backend will generate detailed mock prompt ratings.
* If Supabase credentials are not found, files are saved locally to `/backend/static/audio` and `/backend/static/reports` respectively.
