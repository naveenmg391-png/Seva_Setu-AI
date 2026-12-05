from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.api.routes import (
    agents,
    auth,
    chat,
    citizen,
    documents,
    eligibility,
    gateway,
    notifications,
    progress,
    recommendations,
    schemes,
    system,
)
from app.core.config import get_settings
from app.core.logging import configure_logging
from app.db.models import Base
from app.db.session import SessionLocal, engine, ensure_schema_extensions
from app.rag.ingest import ingest_knowledge_base
from app.services.government_gateway import seed_government_gateway_catalogue
from app.services.sample_seed_service import seed_sample_citizen_data
from app.services.scheduler_service import start_background_scheduler, stop_background_scheduler
from app.services.scheme_service import seed_schemes_from_json

logger = configure_logging()
settings = get_settings()

ROOT_DIR = Path(__file__).resolve().parents[2]
FRONTEND_DIST_DIR = (ROOT_DIR / "frontend" / "dist").resolve()
FRONTEND_INDEX_HTML = FRONTEND_DIST_DIR / "index.html"


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize database schema, seed verified schemes, gateway catalogue, and index Qdrant RAG."""
    ensure_schema_extensions(engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seeded = seed_schemes_from_json(db)
        gw_counts = seed_government_gateway_catalogue(db)
        sample_counts = seed_sample_citizen_data(db)
        logger.info(
            "Seeded %d official schemes, %d jurisdictions, %d government sources, %d API registry entries, sample=%s.",
            seeded,
            gw_counts["jurisdictions"],
            gw_counts["sources"],
            gw_counts["apis"],
            sample_counts,
        )
    finally:
        db.close()

    try:
        chunks_indexed = ingest_knowledge_base()
        logger.info("Qdrant knowledge engine ready with %d chunks.", chunks_indexed)
    except Exception as exc:
        logger.error("Qdrant RAG indexing error during startup: %s", exc)

    start_background_scheduler()

    yield

    stop_background_scheduler()
    from app.rag.qdrant_store import reset_qdrant_client
    reset_qdrant_client()


app = FastAPI(
    title="SEVA SETU AI API",
    description=(
        "Multi-agent citizen service intelligence platform for India: "
        "LangGraph orchestration, Qdrant RAG, deterministic eligibility checks, and Tesseract/Vision OCR."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX or None,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.exception_handler(Exception)
async def safe_global_exception_handler(_request: Request, exc: Exception):
    logger.exception("Unhandled server error: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected internal error occurred. Please try again."},
    )


app.include_router(auth.router)
app.include_router(citizen.router)
app.include_router(schemes.router)
app.include_router(eligibility.router)
app.include_router(agents.router)
app.include_router(chat.router)
app.include_router(documents.router)
app.include_router(recommendations.router)
app.include_router(progress.router)
app.include_router(gateway.router)
app.include_router(notifications.router)
app.include_router(system.router)

if (FRONTEND_DIST_DIR / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIST_DIR / "assets")), name="frontend-assets")


@app.get("/")
def root():
    if FRONTEND_INDEX_HTML.is_file():
        return FileResponse(str(FRONTEND_INDEX_HTML))
    return {
        "name": "SEVA SETU AI",
        "tagline": "One Citizen. Every Service. One Intelligent Platform.",
        "docs": "/docs",
        "health": "/api/health",
    }


@app.get("/{full_path:path}", include_in_schema=False)
def spa_fallback(full_path: str):
    if full_path == "api" or full_path.startswith("api/") or full_path in {"docs", "redoc", "openapi.json"}:
        raise HTTPException(status_code=404, detail="Not Found")

    if FRONTEND_INDEX_HTML.is_file():
        candidate = (FRONTEND_DIST_DIR / full_path).resolve()
        if candidate.is_relative_to(FRONTEND_DIST_DIR) and candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(FRONTEND_INDEX_HTML))

    raise HTTPException(status_code=404, detail="Not Found")
