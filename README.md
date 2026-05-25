# UMich AI Academic Adviser

A conversational AI academic adviser for University of Michigan students.  
Students describe their major, completed courses, and interests — the adviser recommends courses, checks prerequisites, simulates GPA impact, and explains its reasoning through a chat interface.

---

## Tech Stack

| Layer | Tool |
|---|---|
| Frontend | React 18 · TypeScript · Tailwind CSS · Vite |
| Backend | Python 3.11+ · Flask · Flask-CORS |
| LLM | Anthropic Claude (`claude-sonnet-4-20250514`) |
| Embeddings | HuggingFace `sentence-transformers/all-MiniLM-L6-v2` |
| Vector DB | ChromaDB (local persistent) |
| Prereq Graph | NetworkX |

---

## Project Structure

```
umich-adviser/
├── data/
│   ├── mock_courses.json     # 32 courses across EECS, MATH, STATS, SI
│   └── loader.py             # load_courses(source="mock"|"scrape"|"umich_api")
├── backend/
│   ├── core/
│   │   ├── embedder.py       # ChromaDB indexing + semantic retrieve()
│   │   ├── prereqs.py        # NetworkX prereq graph + eligibility check
│   │   ├── gpa.py            # GPA, what-if, target grade calculator
│   │   └── adviser.py        # RAG + Claude chat function
│   └── api/
│       └── routes.py         # Flask REST API (7 endpoints)
├── scripts/
│   └── scraper.py            # (Phase 5) LSA course guide scraper
├── frontend/
│   └── src/
│       ├── components/       # CourseCard, ChatWindow, MessageInput, …
│       ├── pages/            # Chat.tsx, GPA.tsx
│       ├── api.ts            # Typed fetch wrappers
│       └── types.ts          # Shared TypeScript interfaces
├── requirements.txt
├── .env.example
└── README.md
```

---

## Quick Start

### Backend

```bash
# 1. Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Set your API key
cp .env.example .env
# Edit .env and fill in ANTHROPIC_API_KEY

# 4. Run the Flask server
python -m backend.api.routes
# → http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/chat` | Send a message; returns adviser reply |
| GET | `/api/courses` | List all courses (optional `?department=EECS`) |
| POST | `/api/courses/eligible` | Courses the student can take next |
| POST | `/api/courses/<id>/prereqs` | Missing prerequisites for a course |
| POST | `/api/gpa` | Calculate weighted GPA |
| POST | `/api/gpa/whatif` | Simulate GPA with projected courses |
| POST | `/api/gpa/target` | Grade needed to reach a target GPA |

---

## Features

- **Conversational adviser** — multi-turn chat with memory of the conversation
- **RAG retrieval** — semantic search over course descriptions via ChromaDB
- **Prerequisite checking** — directed graph ensures only eligible courses are recommended
- **GPA calculator** — weighted GPA with live updates
- **What-If analysis** — see how projected courses affect your GPA
- **Target grade calculator** — find what grade you need to hit your goal GPA
- **U-M branding** — maize and blue color scheme throughout

---

## Deployment

### Backend → Railway
1. Add `Procfile`: `web: python -m backend.api.routes`
2. Set `ANTHROPIC_API_KEY` in Railway dashboard
3. Mount a persistent volume at `./chroma_db` for ChromaDB

### Frontend → Vercel
1. Update `VITE_API_URL` in `frontend/.env.production` to your Railway URL
2. Connect GitHub repo to Vercel — auto-deploys on push to `main`

