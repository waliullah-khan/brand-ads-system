# BrandXYZ — Brand Content System

Open-source web app for **image and video generation** (Replicate), **reference uploads** to Azure Blob Storage, and an optional **competitor library** backed by Airtable.

**License:** [MIT](LICENSE)

---

## What’s in this repo

| Area | Stack |
|------|--------|
| Backend | Python 3.11+, FastAPI, Replicate SDK, Azure Storage SDK |
| Frontend | React 19, Vite 7, TypeScript |
| Deploy | Example [`render.yaml`](render.yaml) for the API on [Render](https://render.com) |

---

## Prerequisites

- **Python 3.11+** (see `backend/.python-version`)
- **Node.js 20+** (for the frontend; use an LTS release)
- Accounts / keys as needed:
  - [Replicate](https://replicate.com) API token
  - [Azure Storage](https://azure.microsoft.com/products/storage/blobs/) account and container for uploads
  - (Optional) [Airtable](https://airtable.com) base for competitor library

---

## Quick start (local)

### 1. Clone and backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- **Windows (PowerShell):** `.venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source .venv/bin/activate`

```bash
pip install -r requirements.txt
copy .env.example .env
# On macOS/Linux use: cp .env.example .env
```

Edit `backend/.env` with your real secrets (see [Environment variables](#environment-variables)).

Run the API **from the `backend` directory** (imports use the `app` package):

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- API base: `http://127.0.0.1:8000`
- Health check: `GET http://127.0.0.1:8000/health`

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
copy .env.example .env.local
# macOS/Linux: cp .env.example .env.local
# Optional: set VITE_API_URL only if the API is not proxied (see below)
npm run dev
```

Open the URL Vite prints (default **http://localhost:5173**). The dev server **proxies** `/api` to `http://localhost:8000`, so you usually do **not** need `VITE_API_URL` locally.

### 3. Production build (frontend)

```bash
cd frontend
npm run build
```

If the backend is on another origin, set `VITE_API_URL` to the full API prefix (including `/api`) **before** `npm run build`, e.g. `VITE_API_URL=https://your-service.onrender.com/api`.

---

## Environment variables

Create `backend/.env` (never commit it). Copy from `backend/.env.example`.

| Variable | Required | Purpose |
|----------|----------|---------|
| `REPLICATE_API_TOKEN` | Yes | Replicate API access |
| `AZURE_STORAGE_CONNECTION_STRING` | Yes* | Blob uploads (`/api/upload`) |
| `AZURE_STORAGE_CONTAINER_NAME` | No | Container name (default `brandxyz-reference-images`) |
| `CORS_ORIGINS` | No | Comma-separated browser origins, or `*` (tighten in production) |
| `AIRTABLE_API_KEY` | No** | Competitor library |
| `AIRTABLE_BASE_ID` | No** | Competitor library |
| `AIRTABLE_TABLE_ID` | No** | Competitor library |

\*Required if you use reference uploads; otherwise uploads will fail.  
\**All three required for `GET /api/competitor-library`; if missing, that route returns **503** with a clear message.

Frontend (optional), in `frontend/.env` or `.env.local`:

| Variable | Purpose |
|----------|---------|
| `VITE_API_URL` | Base URL for API calls (default `/api`). Set when the built app talks to a remote backend. |

---

## API overview

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness |
| POST | `/api/upload` | Multipart upload to Azure Blob |
| POST | `/api/images/generate` | Text-to-image (optional reference image for edit-style flow) |
| GET | `/api/images/{prediction_id}` | Prediction status (extension point; images are mostly synchronous today) |
| POST | `/api/videos/generate` | Start video job; returns `prediction_id` |
| GET | `/api/videos/{prediction_id}` | Poll until `succeeded` / failed |
| GET | `/api/competitor-library` | Airtable-backed list (requires Airtable env vars) |

Interactive docs: `http://127.0.0.1:8000/docs` when the server is running.

---

## Features (UI)

- **Image generation** — prompts, aspect ratio, optional reference image URL
- **Video generation** — async flow with polling and status UI
- **Ad type presets** — prompt templates
- **Reference upload** — images / audio to Azure for downstream models
- **Content gallery** — view and download generated assets
- **Competitor library** — when Airtable is configured

---

## Deploying the backend (Render)

This repo includes [`render.yaml`](render.yaml). In the Render dashboard, set **environment variables** for every key listed there (`sync: false` means values are **not** in the repo — you add them in the UI). Do not paste secrets into `render.yaml`.

---

## Publishing on GitHub (checklist)

1. **Confirm no secrets in git:** run `git log -p` and search for tokens if you ever committed `.env`. Use [GitHub secret scanning](https://docs.github.com/code-security/secret-scanning) and rotate any leaked keys.
2. **Keep `.env` untracked** — already listed in `.gitignore`.
3. **Use `.env.example` only** for placeholders — no real tokens.
4. **Optional:** add a `SECURITY.md` if you want a coordinated disclosure policy (not required for MIT).

---

## Security notes

- Treat `REPLICATE_API_TOKEN`, Azure connection strings, and Airtable keys like passwords.
- Restrict `CORS_ORIGINS` to your real front-end origins in production.
- The API is intended to run **server-side**; do not expose provider keys in the browser.

---

## Project layout

```
brandxyz/
├── backend/          # FastAPI app (run uvicorn from here)
├── frontend/         # Vite + React SPA
├── render.yaml       # Example Render service definition (secrets in dashboard)
└── README.md
```
