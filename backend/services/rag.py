"""
RAG query service.
- Loads all FAISS indexes from disk
- Embeds user query with HuggingFace sentence-transformers/all-MiniLM-L6-v2
- Retrieves top-k=5 most similar chunks across all indexed documents
- Builds LangChain RetrievalQA chain with OpenAI GPT-4o-mini (temperature=0.1)
- Returns: answer, source_chunks, latency_ms, faithfulness_score
"""

import json
import logging
import time
from pathlib import Path
from typing import List, Dict, Any, Optional

import faiss
import numpy as np
from sentence_transformers import SentenceTransformer
from openai import OpenAI

from core.config import get_settings
from services.ingestion import get_embedding_model, get_faiss_index_paths
from services.evaluator import evaluate_rag_response

logger = logging.getLogger(__name__)
settings = get_settings()

_openai_client = None


def get_openai_client():
    global _openai_client
    if _openai_client is None:
        _openai_client = OpenAI(api_key=settings.openai_api_key)
    return _openai_client


def load_all_indexes(doc_ids: List[str]) -> List[Dict[str, Any]]:
    """Load FAISS indexes + chunk metadata for given doc_ids."""
    loaded = []
    for doc_id in doc_ids:
        index_path, meta_path = get_faiss_index_paths(doc_id)
        if not Path(index_path).exists() or not Path(meta_path).exists():
            logger.warning(f"Index missing for doc_id={doc_id}, skipping")
            continue
        index = faiss.read_index(index_path)
        with open(meta_path, "r", encoding="utf-8") as f:
            metadata = json.load(f)
        loaded.append({"index": index, "metadata": metadata, "doc_id": doc_id})
    return loaded


def embed_query(query: str) -> np.ndarray:
    """Embed the user query using the same model as ingestion."""
    model = get_embedding_model()
    embedding = model.encode([query], show_progress_bar=False)
    embedding = np.array(embedding, dtype=np.float32)
    faiss.normalize_L2(embedding)
    return embedding


def retrieve_chunks(
    query_embedding: np.ndarray,
    loaded_indexes: List[Dict[str, Any]],
    top_k: int = None,
) -> List[Dict[str, Any]]:
    """Search all FAISS indexes and return top-k chunks globally."""
    top_k = top_k or settings.top_k_retrieval
    all_results = []

    for idx_data in loaded_indexes:
        index = idx_data["index"]
        metadata = idx_data["metadata"]

        if index.ntotal == 0:
            continue

        k = min(top_k, index.ntotal)
        distances, indices = index.search(query_embedding, k)

        for dist, chunk_idx in zip(distances[0], indices[0]):
            if chunk_idx < 0 or chunk_idx >= len(metadata):
                continue
            chunk = metadata[chunk_idx].copy()
            chunk["score"] = float(1 / (1 + dist))  # similarity score
            all_results.append(chunk)

    # Sort by score descending and take top_k globally
    all_results.sort(key=lambda x: x["score"], reverse=True)
    return all_results[:top_k]


def build_context(chunks: List[Dict[str, Any]]) -> str:
    """Format retrieved chunks into a context string for the LLM."""
    parts = []
    for i, chunk in enumerate(chunks, 1):
        parts.append(
            f"[Source {i}: {chunk['filename']}, Page {chunk['page_number']}]\n"
            f"{chunk['text']}"
        )
    return "\n\n---\n\n".join(parts)


def query_rag(
    query: str,
    doc_ids: List[str],
    user_id: str,
    db=None,
) -> Dict[str, Any]:
    """
    Full RAG pipeline:
    1. Embed query
    2. Retrieve top-k chunks
    3. Build prompt
    4. Call GPT-4o-mini
    5. Evaluate faithfulness
    6. Return structured response
    """
    start_time = time.time()

    # Load all document indexes
    if not doc_ids:
        return {
            "answer": "No documents have been uploaded yet. Please upload a PDF or DOCX document first.",
            "source_chunks": [],
            "latency_ms": 0,
            "faithfulness_score": 0,
            "context_precision_score": 0,
        }

    loaded_indexes = load_all_indexes(doc_ids)
    if not loaded_indexes:
        return {
            "answer": "No searchable documents found. Please re-upload your documents.",
            "source_chunks": [],
            "latency_ms": 0,
            "faithfulness_score": 0,
            "context_precision_score": 0,
        }

    # 1. Embed query
    query_embedding = embed_query(query)

    # 2. Retrieve chunks
    chunks = retrieve_chunks(query_embedding, loaded_indexes)

    if not chunks:
        return {
            "answer": "I could not find relevant content in your documents for this query.",
            "source_chunks": [],
            "latency_ms": round((time.time() - start_time) * 1000, 2),
            "faithfulness_score": 0,
            "context_precision_score": 0,
        }

    # 3. Build context
    context = build_context(chunks)
    MAX_CONTEXT_CHARS = 12000
    if len(context) > MAX_CONTEXT_CHARS:
        context = context[:MAX_CONTEXT_CHARS] + "\n\n[Context truncated]"

    # 4. Call GPT-4o-mini via OpenAI SDK
    client = get_openai_client()

    system_prompt = (
        "You are DocuMind AI, an expert document intelligence assistant. "
        "Answer the user's question ONLY based on the provided document context. "
        "If the answer is not in the context, clearly state that. "
        "Be precise, factual, and cite sources when possible. "
        "Format your answer in clear, readable markdown."
    )

    user_prompt = f"""Document Context:
{context}

User Question: {query}

Please provide a comprehensive, accurate answer based solely on the document context above."""

    try:
        response = client.chat.completions.create(
            model=settings.openai_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.1,
            max_tokens=1024,
        )
        answer = response.choices[0].message.content
    except Exception as e:
        logger.error(f"OpenAI call failed: {e}")
        return {
            "answer": "The AI service is temporarily unavailable. Please try again.",
            "source_chunks": [
                {
                    "filename": c["filename"],
                    "page_number": c["page_number"],
                    "text": c["text"][:200] + "..." if len(c["text"]) > 200 else c["text"],
                    "score": round(c["score"], 4),
                }
                for c in chunks
            ],
            "latency_ms": round((time.time() - start_time) * 1000, 2),
            "faithfulness_score": 0,
            "context_precision_score": 0,
        }
    latency_ms = round((time.time() - start_time) * 1000, 2)

    # 5. Format source chunks for response
    source_chunks = [
        {
            "filename": c["filename"],
            "page_number": c["page_number"],
            "text": c["text"][:200] + "..." if len(c["text"]) > 200 else c["text"],
            "score": round(c["score"], 4),
        }
        for c in chunks
    ]

    # 6. Evaluate
    eval_result = evaluate_rag_response(
        query=query,
        answer=answer,
        context=context,
        chunks=chunks,
    )

    return {
        "answer": answer,
        "source_chunks": source_chunks,
        "latency_ms": latency_ms,
        "faithfulness_score": eval_result.get("faithfulness_score", 0),
        "context_precision_score": eval_result.get("context_precision_score", 0),
    }
