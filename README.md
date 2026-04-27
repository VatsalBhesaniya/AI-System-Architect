# AI System Architect
AI System Architect is a full-stack app that helps generate a system design in four guided stages using AI.
It includes a Next.js frontend and a FastAPI backend powered by an Ollama cloud model.
## Features
- Stage 1: Generate functional and non-functional requirements from a product idea
- Stage 2: Generate a domain model (entities + relationships) from curated requirements
- Stage 3: Generate service boundaries from curated domain model
- Stage 4: Generate system flows from curated services
- In-app project state persistence for iterative design
## Tech stack
- Frontend: Next.js, React, TypeScript, Zustand
- Backend: FastAPI, Pydantic, Ollama Python client
## Project structure
- `frontend/`: Next.js web application
- `backend/`: FastAPI service with orchestrator, prompts, and schemas
- `.github/workflows/ci.yml`: GitHub Actions CI checks
## Quick start
### 1) Configure environment variables
Copy the template and fill your values:
```bash
cp .env.example .env
```
Required:
- `OLLAMA_API_KEY`: API key used by the backend Ollama client
Optional:
- `NEXT_PUBLIC_BACKEND_BASE_URL` (default: `http://localhost:8000`)
### 2) Start backend
```bash
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
backend/.venv/bin/uvicorn main:app --reload --app-dir backend
```
### 3) Start frontend
```bash
npm ci --prefix frontend
npm run dev --prefix frontend
```
### 4) Open the app
- Frontend UI: `http://localhost:3000`
- Backend API docs: `http://localhost:8000/docs`
## Backend endpoints
- `POST /design/requirements`
- `POST /design/domain-model`
- `POST /design/services`
- `POST /design/flows`
## CI
GitHub Actions runs:
- Frontend lint and build
- Backend dependency installation and Python compile checks
## Contributing
See `CONTRIBUTING.md`.
## Security
See `SECURITY.md`.
## License
MIT License. See `LICENSE`.