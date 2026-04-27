from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes_design import router as design_router

app = FastAPI(
    title="AI System Architect - Full Pipeline",
    description="Stages 1-4: requirements, domain model, services, flows",
    version="0.3.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(design_router)