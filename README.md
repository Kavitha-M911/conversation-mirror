# Conversation Mirror 🪞

An AI-powered communication coach. Upload an audio recording or paste a
transcript from an interview, meeting, presentation, or everyday
conversation, and get a private, structured feedback report: scores,
speaking balance, filler words, strengths, weaknesses, coaching tips, and
a downloadable PDF.

> ⚠️ **All scores (communication, confidence, clarity, empathy,
> professionalism) and badges are AI-generated estimates based on text
> patterns only.** They are not clinical, psychological, or objective
> measurements of you as a person — treat them as a reflection prompt.

---

## 1. Folder Structure

```
conversation-mirror/
├── backend/
│   ├── main.py                # FastAPI entrypoint
│   ├── requirements.txt
│   ├── .env.example
│   ├── api/
│   │   ├── upload.py          # POST /upload   (audio -> transcript)
│   │   ├── analyze.py         # POST /analyze  (transcript -> scores)
│   │   ├── history.py         # GET  /history
│   │   └── report.py          # GET  /report/{id} (PDF)
│   ├── services/
│   │   ├── whisper_service.py # Speech-to-text
│   │   ├── llm_service.py     # Gemini/OpenAI analysis + local fallback
│   │   └── pdf_service.py     # PDF report generation
│   ├── database/
│   │   ├── db.py              # SQLAlchemy engine/session
│   │   └── models.py          # Analysis table
│   ├── uploads/                # temp audio storage (auto-created)
│   └── reports/                 # generated PDFs (auto-created)
├── frontend/
│   ├── src/
│   │   ├── components/         # UploadArea, Charts, ScoreCard, Navbar...
│   │   ├── pages/               # Home, History, About, Profile
│   │   ├── context/ThemeContext.jsx
│   │   ├── api/client.js
│   │   ├── App.jsx / main.jsx / index.css
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── database/
│   └── sample_data/sample_transcript.txt
└── README.md
```

---

## 2. Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+
- (Optional) A **Gemini API key** or **OpenAI API key** for real LLM analysis.
  Without one, the backend automatically uses a local heuristic analyzer so
  the app still fully works for a demo.
- (Optional) `ffmpeg` installed and on your PATH — required by Whisper to
  decode MP3/M4A audio. On macOS: `brew install ffmpeg`. On Ubuntu:
  `sudo apt install ffmpeg`. On Windows: download from ffmpeg.org and add
  to PATH.

---

## 3. Step-by-Step Installation

### Step 1 — Get the code
Unzip the project, or clone it, then `cd conversation-mirror`.

### Step 2 — Backend setup
```bash
cd backend
python -m venv venv

# Activate the virtual environment
source venv/bin/activate        # macOS/Linux
venv\Scripts\activate           # Windows

pip install -r requirements.txt
```

### Step 3 — Configure environment variables
```bash
cp .env.example .env
```
Open `.env` and fill in what you have:
```env
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
LLM_PROVIDER=gemini
WHISPER_MODEL=base
DATABASE_URL=sqlite:///./database/conversation_mirror.db
CORS_ORIGINS=http://localhost:5173
UPLOAD_DIR=./uploads
REPORT_DIR=./reports
```
*You only need ONE of GEMINI_API_KEY / OPENAI_API_KEY. If neither is set,
the app still works using the built-in local analyzer.*

### Step 4 — Run the backend
```bash
uvicorn main:app --reload --port 8000
```
Visit `http://localhost:8000/docs` to see the interactive Swagger API docs
and confirm it's running.

> First run downloads the Whisper model (`base` ≈ 140MB) — this can take a
> minute depending on your connection.

### Step 5 — Frontend setup (in a new terminal)
```bash
cd frontend
npm install
```

### Step 6 — Configure the frontend API URL
Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:8000
```

### Step 7 — Run the frontend
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Step 8 — Try it out
1. Go to the **Analyze** page.
2. Choose a conversation mode (Interview / Meeting / Presentation / Relationship).
3. Click **Paste Transcript** and paste the contents of
   `database/sample_data/sample_transcript.txt`.
4. Click **Analyze Conversation**.
5. View your dashboard, download the PDF report, and check **History** to
   see it saved.

---

## 4. API Reference

| Method | Endpoint          | Description                                       |
|--------|-------------------|----------------------------------------------------|
| POST   | `/upload`         | Upload audio (mp3/wav/m4a) → returns transcript     |
| POST   | `/analyze`        | Analyze a transcript → returns scores + saves to DB |
| GET    | `/history`        | List past analyses (most recent first)              |
| GET    | `/report/{id}`    | Download a PDF report for a saved analysis           |
| GET    | `/health`         | Health check                                         |

Full interactive docs at `/docs` once the backend is running.

---

## 5. Deployment Guide (quick reference)

**Backend (e.g. Render / Railway / Fly.io / a VPS):**
1. Push the `backend/` folder as its own service.
2. Set environment variables from `.env.example` in your host's dashboard.
3. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Ensure `ffmpeg` is available in the build image (add a buildpack/apt step).
5. Use a persistent volume/disk for `database/`, `uploads/`, and `reports/`
   if your host wipes the filesystem on redeploy (otherwise history will reset).

**Frontend (e.g. Vercel / Netlify):**
1. Push the `frontend/` folder.
2. Build command: `npm run build`, output directory: `dist`.
3. Set env var `VITE_API_URL` to your deployed backend URL.
4. Update backend's `CORS_ORIGINS` to include your deployed frontend URL.

**Database:** SQLite ships as a single file — fine for a hackathon demo or
small deployment. For production/multi-instance scaling, swap
`DATABASE_URL` for Postgres (SQLAlchemy makes this a config-only change).

---

## 6. Notes on the AI Analysis

- The LLM prompt lives in `backend/services/llm_service.py` and returns
  strict JSON matching a fixed schema (scores, filler words, speaking
  balance, strengths/weaknesses, 5 suggestions, motivational summary).
- `conversation_mode` (interview/meeting/presentation/relationship) is
  folded into the prompt so feedback is contextually weighted.
- If both LLM providers are unavailable, a deterministic local heuristic
  analyzer (regex-based filler word detection + simple scoring) is used so
  the demo never breaks.

## 7. Tech Stack Summary

- **Frontend:** React (Vite), Tailwind CSS, Chart.js, React Router, Axios, lucide-react
- **Backend:** FastAPI, SQLAlchemy, SQLite
- **AI:** Google Gemini (primary) / OpenAI (fallback) / local heuristic (offline fallback)
- **Speech-to-Text:** OpenAI Whisper (local, no API key required)
- **PDF Generation:** ReportLab
