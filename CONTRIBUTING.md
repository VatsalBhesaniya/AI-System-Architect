# Contributing
Thanks for your interest in improving AI System Architect.
## Before you start
- Open an issue for significant changes so scope and direction are clear.
- Keep pull requests focused and small where possible.
## Local setup
1. Copy environment variables:
   - `cp .env.example .env`
2. Backend:
   - `python3 -m venv backend/.venv`
   - `backend/.venv/bin/pip install -r backend/requirements.txt`
   - `backend/.venv/bin/uvicorn main:app --reload --app-dir backend`
3. Frontend:
   - `npm ci --prefix frontend`
   - `npm run dev --prefix frontend`
## Pull request checklist
- Update docs when behavior or setup changes.
- Ensure frontend lints and builds:
  - `npm run lint --prefix frontend`
  - `npm run build --prefix frontend`
- Ensure backend compiles:
  - `python3 -m compileall backend`
- Include clear PR title and description with motivation and testing notes.
## Code style
- Frontend: TypeScript + ESLint rules in `frontend/eslint.config.mjs`
- Backend: Clear typing and simple, testable service boundaries
