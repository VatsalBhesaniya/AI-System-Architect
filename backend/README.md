# Backend (FastAPI)
FastAPI service for the AI System Architect pipeline.
## Responsibilities
- Expose `/design/*` endpoints for each generation stage
- Orchestrate prompt construction and LLM calls
- Validate and parse structured JSON responses
## Endpoints
- `POST /design/requirements`
- `POST /design/domain-model`
- `POST /design/services`
- `POST /design/flows`
## Environment
Required:
- `OLLAMA_API_KEY`
## Local run
```bash
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
backend/.venv/bin/uvicorn main:app --reload --app-dir backend
```
