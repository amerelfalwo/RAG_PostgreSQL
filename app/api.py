import logging
from pathlib import Path
from typing import Any, Dict, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app.database.fallback_store import LocalFAQFallbackStore
from app.database.vector_store import VectorStore
from app.services.synthesizer import Synthesizer

STATIC_DIR = Path(__file__).resolve().parent / "static"

app = FastAPI(title="Customer Support RAG API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    provider: str = "gemini"
    filters: Optional[Dict[str, Any]] = Field(
        default=None,
        description="Optional metadata filters for the vector search",
    )


_vec: Optional[Any] = None


def get_vector_store() -> Any:
    global _vec
    if _vec is None:
        try:
            _vec = VectorStore()
        except Exception as db_exc:
            logging.warning(
                "Could not connect to PostgreSQL (%s). Falling back to LocalFAQFallbackStore.",
                db_exc,
            )
            _vec = LocalFAQFallbackStore()
    return _vec

if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/", include_in_schema=False)
async def serve_frontend():
    index_file = STATIC_DIR / "index.html"
    if not index_file.exists():
        raise HTTPException(status_code=404, detail="Frontend not found")
    return FileResponse(index_file)


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}


@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        vec = get_vector_store()
        results = vec.search(
            query_text=request.question,
            limit=3,
            metadata_filter=request.filters,
            return_dataframe=False,
        )
        print(f"Raw vecs results: {results}")

        response = Synthesizer.generate_response(
            question=request.question,
            context=results,
            provider=request.provider,
        )
        return {
            "question": request.question,
            "answer": response.answer,
            "thoughts": response.thought_process,
            "enough_context": response.enough_context,
        }
    except Exception as exc:
        logging.exception("Error in /api/chat")
        raise HTTPException(status_code=500, detail=str(exc))
