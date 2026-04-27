# Frontend (Next.js)
This directory contains the UI for AI System Architect.
## Requirements
- Node.js 20+
- npm
## Environment
Create `frontend/.env.local` if you need to override the backend URL:
```bash
NEXT_PUBLIC_BACKEND_BASE_URL=http://localhost:8000
```
If omitted, the frontend defaults to `http://localhost:8000`.
## Run locally
From repository root:
```bash
npm ci --prefix frontend
npm run dev --prefix frontend
```
Then open `http://localhost:3000`.
## Quality checks
```bash
npm run lint --prefix frontend
npm run build --prefix frontend
```
