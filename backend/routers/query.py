import json
import logging
import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from core.security import get_current_user
from models.database import Document, QueryLog, EvalLog
from models.session import get_db
from services.rag import query_rag

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/query", tags=["query"])


class QueryRequest(BaseModel):
    query: str
    doc_ids: Optional[List[str]] = None  # if None, query across all user docs


class SourceChunk(BaseModel):
    filename: str
    page_number: int
    text: str
    score: float


class QueryResponse(BaseModel):
    answer: str
    source_chunks: List[SourceChunk]
    latency_ms: float
    faithfulness_score: float
    context_precision_score: float
    query_id: str


@router.post("/", response_model=QueryResponse)
def run_query(
    payload: QueryRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["sub"]

    if not payload.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    # Determine which doc_ids to search
    if payload.doc_ids:
        doc_ids = payload.doc_ids
    else:
        # Search all documents owned by the user
        user_uuid = uuid.UUID(user_id)
        docs = db.query(Document).filter(Document.user_id == user_uuid).all()
        doc_ids = [str(d.id) for d in docs]

    # Run RAG pipeline
    try:
        result = query_rag(
            query=payload.query,
            doc_ids=doc_ids,
            user_id=user_id,
            db=db,
        )
    except Exception as e:
        logger.exception(f"RAG query failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Query failed: {str(e)}",
        )

    # Store query log in PostgreSQL
    query_id = str(uuid.uuid4())
    query_log = QueryLog(
        id=uuid.UUID(query_id),
        query_text=payload.query,
        answer_text=result["answer"],
        source_chunks=json.dumps(result["source_chunks"]),
        latency_ms=result["latency_ms"],
        faithfulness_score=result["faithfulness_score"],
        context_precision_score=result["context_precision_score"],
        user_id=uuid.UUID(user_id),
    )
    db.add(query_log)

    # Store eval log
    eval_log = EvalLog(
        query_log_id=uuid.UUID(query_id),
        faithfulness_score=result["faithfulness_score"],
        context_precision_score=result["context_precision_score"],
        latency_ms=result["latency_ms"],
        model_used="gpt-4o-mini",
    )
    db.add(eval_log)
    db.commit()

    return QueryResponse(
        answer=result["answer"],
        source_chunks=result["source_chunks"],
        latency_ms=result["latency_ms"],
        faithfulness_score=result["faithfulness_score"],
        context_precision_score=result["context_precision_score"],
        query_id=query_id,
    )


@router.get("/history")
def query_history(
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["sub"]
    user_uuid = uuid.UUID(user_id)

    logs = (
        db.query(QueryLog)
        .filter(QueryLog.user_id == user_uuid)
        .order_by(QueryLog.created_at.desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "id": str(log.id),
            "query": log.query_text,
            "answer": log.answer_text,
            "latency_ms": log.latency_ms,
            "faithfulness_score": log.faithfulness_score,
            "context_precision_score": log.context_precision_score,
            "created_at": log.created_at.isoformat() if log.created_at else None,
        }
        for log in logs
    ]


@router.get("/analytics")
def query_analytics(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Aggregate analytics for the dashboard."""
    user_id = current_user["sub"]
    user_uuid = uuid.UUID(user_id)

    from sqlalchemy import func, cast, Date
    from datetime import date, timedelta

    logs = (
        db.query(QueryLog).filter(QueryLog.user_id == user_uuid).all()
    )

    if not logs:
        return {
            "total_queries": 0,
            "avg_latency_ms": 0,
            "avg_faithfulness": 0,
            "queries_today": 0,
            "latency_over_time": [],
            "faithfulness_distribution": [],
        }

    today = date.today()
    queries_today = sum(
        1 for log in logs if log.created_at and log.created_at.date() == today
    )

    latencies = [log.latency_ms for log in logs if log.latency_ms]
    faithfulness_scores = [log.faithfulness_score for log in logs if log.faithfulness_score]

    # Latency over time (last 30 days)
    latency_over_time = []
    for log in sorted(logs, key=lambda x: x.created_at or date.min)[-30:]:
        if log.created_at and log.latency_ms:
            latency_over_time.append({
                "date": log.created_at.isoformat(),
                "latency_ms": log.latency_ms,
            })

    # Faithfulness distribution buckets
    buckets = {"0.0-0.2": 0, "0.2-0.4": 0, "0.4-0.6": 0, "0.6-0.8": 0, "0.8-1.0": 0}
    for score in faithfulness_scores:
        if score < 0.2:
            buckets["0.0-0.2"] += 1
        elif score < 0.4:
            buckets["0.2-0.4"] += 1
        elif score < 0.6:
            buckets["0.4-0.6"] += 1
        elif score < 0.8:
            buckets["0.6-0.8"] += 1
        else:
            buckets["0.8-1.0"] += 1

    return {
        "total_queries": len(logs),
        "avg_latency_ms": round(sum(latencies) / len(latencies), 2) if latencies else 0,
        "avg_faithfulness": round(sum(faithfulness_scores) / len(faithfulness_scores), 3) if faithfulness_scores else 0,
        "queries_today": queries_today,
        "latency_over_time": latency_over_time,
        "faithfulness_distribution": [
            {"range": k, "count": v} for k, v in buckets.items()
        ],
    }
