# RecallDeck

MVP for turning a pasted list of Question/Answer pairs into recall cards.

## Architecture
- Backend: FastAPI + Pydantic v2.
- Deterministic preprocessing, stable record IDs, token-aware batching.
- LLM parsing through an OpenAI-compatible API. Original Q&A text is never overwritten.
- Structural/source validation and per-record retry metadata.
- Frontend: React + TypeScript + Vite; localStorage persistence.

## Run locally

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
# Set OPENAI_API_KEY in .env to enable LLM parsing.
uvicorn app.main:app --reload
```

Without an API key, the endpoint returns a clear configuration error. The deterministic
preprocessing and tests can still be run.

```bash
pytest
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL (normally http://localhost:5173). The API defaults to
http://localhost:8000.

## Input format

Use repeated blocks:

```text
Question: How do you select machining datums?
Answer: First, I identify the primary datum...

Question: How do you prevent distortion?
Answer: I rough-machine the part first...
```

The parser also accepts `Q:` / `A:` labels. It deliberately reports ambiguous or
unrecognized input rather than silently inventing boundaries.

## MVP limitations
- Synchronous processing; no job queue or database.
- Token counting uses `tiktoken` when available and a conservative character
  estimate otherwise.
- Source coverage is a lightweight lexical check plus source-segment traceability,
  not a proof of semantic completeness.
- Speech uses the browser Web Speech API where supported.
