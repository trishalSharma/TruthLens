# TruthLens — AI Investigative Intelligence Platform

> **SEE BEYOND THE HEADLINE.**

TruthLens is a full-stack AI investigative intelligence platform that helps people examine the evidence behind news claims, compare media narratives, understand source credibility, and identify misleading framing.

---

## Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- **Google Gemini API key** (optional — demo mode works without it)

---

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env and add your GEMINI_API_KEY

# Start the backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at: http://localhost:8000  
OpenAPI docs: http://localhost:8000/docs

---

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at: http://localhost:5173

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Optional | Google Gemini API key. Get from [Google AI Studio](https://aistudio.google.com/) |
| `GEMINI_MODEL` | Optional | Model name (default: `gemini-1.5-flash`) |
| `TAVILY_API_KEY` | Optional | Tavily search API. Get from [tavily.com](https://tavily.com) |
| `BRAVE_SEARCH_API_KEY` | Optional | Brave Search API. Get from [brave.com/search/api](https://brave.com/search/api/) |
| `DATABASE_URL` | Optional | SQLite (default) or PostgreSQL URL |
| `SECRET_KEY` | Recommended | Random secret for session tokens |
| `ENVIRONMENT` | Optional | `development` or `production` |
| `DEMO_MODE` | Optional | `true` to enable demo cases (default: `true`) |
| `CORS_ORIGINS` | Optional | Comma-separated allowed origins |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | Optional | Backend URL (default: `http://localhost:8000`) |

---

## Features

### Core Investigation Engine
- **Quick Scan** — Fast single-claim assessment
- **Deep Investigation** — Multi-claim comprehensive analysis
- **6-Stage Pipeline**: Input Processing → Claim Extraction → Evidence Retrieval → Evaluation → Classification → Report

### Investigation Modes
| Mode | Speed | Depth | Best For |
|------|-------|-------|---------|
| Quick Scan | ~30s | Single claim | Headlines, social posts |
| Deep Investigation | ~2-3min | Full analysis | Articles, complex claims |

### Evidence Classification
| Label | Meaning |
|-------|---------|
| `SUPPORTED` | Credible evidence substantially supports the claim |
| `PARTIALLY_SUPPORTED` | Some elements supported but claim is incomplete or overstated |
| `CONTRADICTED` | Strong evidence directly contradicts the claim |
| `MISLEADING` | Factual elements presented without necessary context |
| `UNVERIFIED` | Insufficient evidence to assess |
| `OPINION_OR_UNVERIFIABLE` | Subjective or not objectively verifiable |

### Intelligence Features
- 🔍 **Evidence Graph** — Interactive ReactFlow visualization
- 📰 **Media Intelligence** — Cross-publisher narrative comparison
- 🏛️ **Source Intelligence** — Source characteristic analysis
- 📅 **Event Timeline** — Chronological event reconstruction
- 🤖 **AI Research Copilot** — Evidence-grounded follow-up chat
- 🌐 **Multilingual** — English and Hindi support

### Input Types
- Text claims and headlines
- Full article text
- News URLs (safe fetching with SSRF protection)
- Social media post text
- Image/screenshot upload (OCR + AI analysis)
- PDF documents

---

## Demo Mode

TruthLens includes 3 pre-built demonstration cases that work **without any API keys**:

1. **India's Population** (SUPPORTED) — UN and World Bank data
2. **Vaccine-Autism Myth** (CONTRADICTED) — WHO and CDC evidence
3. **Chocolate Study Claim** (MISLEADING) — Nutrition research context

Demo investigations are clearly labelled: **"SIMULATED DEMONSTRATION — NOT A LIVE INVESTIGATION"**

---

## Search Providers

| Provider | Requires Key | Notes |
|----------|-------------|-------|
| DuckDuckGo | No | Free fallback, may rate-limit |
| Tavily | Yes | Recommended for reliability |
| Brave Search | Yes | Good alternative |

The system automatically falls back: Tavily → Brave → DuckDuckGo

---

## Architecture

```
truthlens/
├── frontend/              # React + Vite + TypeScript + Tailwind
│   └── src/
│       ├── pages/         # All application pages
│       ├── features/      # Domain-specific components
│       ├── components/    # Reusable UI design system
│       ├── services/      # API client and React Query hooks
│       └── types/         # TypeScript interfaces
│
└── backend/               # FastAPI + SQLAlchemy + SQLite
    └── app/
        ├── api/           # REST endpoints
        ├── models/        # SQLAlchemy database models
        ├── schemas/       # Pydantic request/response schemas
        └── services/      # Business logic
            ├── ai/        # Gemini provider
            ├── search/    # DuckDuckGo, Tavily, Brave
            ├── investigation/ # 6-stage pipeline
            ├── documents/ # PDF, image, URL processors
            └── reports/   # PDF report generation
```

---

## Security

- API keys are **backend-only** — never exposed to the browser
- SSRF protection on URL fetching (blocks private IPs)
- File upload validation (MIME type + size limits)
- Input sanitization against prompt injection
- SQLAlchemy parameterized queries
- CORS restrictions
- Rate limiting on all endpoints

---

## Deployment

### Frontend (Vercel)

```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel
vercel deploy
```

Set environment variable `VITE_API_URL` to your backend URL.

### Backend (Render)

1. Create a new Web Service on [render.com](https://render.com)
2. Connect your repository
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add all environment variables

> **Note:** Render's free tier uses ephemeral storage. SQLite data will be lost on redeploy. Use `DATABASE_URL` with a PostgreSQL database (Render, Supabase, Neon) for persistence.

### PostgreSQL (Production)

```env
DATABASE_URL=postgresql+asyncpg://user:password@host:5432/truthlens
```

Add `asyncpg` to requirements.txt for PostgreSQL support.

---

## API Documentation

After starting the backend, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## Limitations

- Evidence retrieval quality depends on search provider availability
- DuckDuckGo may apply rate limits during heavy use
- OCR accuracy varies with image quality
- Hindi support is implemented but search coverage may vary
- TruthLens is an **investigative assistant**, not an arbiter of truth
- It cannot access paywalled content or private social media
- Real-time claim verification has inherent uncertainty

---

## Disclaimer

TruthLens does not claim to determine absolute truth. It is an investigative tool that helps users examine available evidence. All findings should be treated as starting points for further research, not final verdicts. The confidence levels reflect evidence quality, not certainty.

---

*Built with FastAPI, React, Google Gemini, and a commitment to transparent, evidence-based investigation.*
