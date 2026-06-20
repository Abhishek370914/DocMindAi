"""
Document ingestion service.
- Extracts text from PDF (PyMuPDF) and DOCX (python-docx)
- Preprocesses with pandas/numpy (strip, normalize unicode, remove special chars)
- Chunks with LangChain RecursiveCharacterTextSplitter
- Embeds with HuggingFace sentence-transformers/all-MiniLM-L6-v2
- Indexes into FAISS (IndexFlatL2) and persists to disk
- Saves metadata to PostgreSQL
"""

import os
import re
import json
import logging
import uuid
import unicodedata
from pathlib import Path
from typing import List, Tuple, Dict, Any

import numpy as np
import pandas as pd
import faiss
import fitz  # PyMuPDF
from docx import Document as DocxDocument
from sentence_transformers import SentenceTransformer
from langchain.text_splitter import RecursiveCharacterTextSplitter
from sqlalchemy.orm import Session

from core.config import get_settings
from models.database import Document

logger = logging.getLogger(__name__)
settings = get_settings()

# Singleton embedding model (loaded once)
_embedding_model: SentenceTransformer = None


def get_embedding_model() -> SentenceTransformer:
    global _embedding_model
    if _embedding_model is None:
        logger.info(f"Loading embedding model: {settings.embedding_model}")
        _embedding_model = SentenceTransformer(settings.embedding_model)
    return _embedding_model


# ─── Text Extraction ─────────────────────────────────────────────────────────

def extract_text_from_pdf(file_path: str) -> List[Tuple[str, int]]:
    """Returns list of (text, page_number) tuples."""
    doc = fitz.open(file_path)
    pages = []
    for page_num, page in enumerate(doc, start=1):
        text = page.get_text("text")
        if text.strip():
            pages.append((text, page_num))
    doc.close()
    return pages


def extract_text_from_docx(file_path: str) -> List[Tuple[str, int]]:
    """Returns list of (paragraph_text, paragraph_index) tuples."""
    doc = DocxDocument(file_path)
    paragraphs = []
    for idx, para in enumerate(doc.paragraphs, start=1):
        if para.text.strip():
            paragraphs.append((para.text, 0))
    return paragraphs


# ─── Text Preprocessing ──────────────────────────────────────────────────────

def preprocess_text(text: str) -> str:
    """Normalize unicode, strip whitespace, remove control characters."""
    # Normalize unicode (NFKC)
    text = unicodedata.normalize("NFKC", text)
    # Remove control characters (except newlines/tabs)
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text)
    # Collapse multiple whitespace but preserve paragraph breaks
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    # Strip leading/trailing whitespace
    text = text.strip()
    return text


def preprocess_pages(pages: List[Tuple[str, int]]) -> pd.DataFrame:
    """Use pandas/numpy to preprocess extracted text pages."""
    df = pd.DataFrame(pages, columns=["raw_text", "page_number"])
    df["text"] = df["raw_text"].apply(preprocess_text)
    # Drop empty rows
    df = df[df["text"].str.len() > 0].reset_index(drop=True)
    # Calculate text length stats with numpy
    lengths = np.array(df["text"].str.len().tolist())
    logger.info(
        f"Preprocessed {len(df)} pages. "
        f"Avg length: {np.mean(lengths):.0f}, "
        f"Max: {np.max(lengths)}, Min: {np.min(lengths)}"
    )
    return df


# ─── Chunking ─────────────────────────────────────────────────────────────────

# Chunk params tuned experimentally:
# chunk_size=512, chunk_overlap=64 gave best faithfulness scores
# vs chunk_size=256/overlap=32 (too fragmented)
# and chunk_size=1024/overlap=128 (too much noise per chunk)
def chunk_text(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Split text into overlapping chunks with page metadata."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    chunks = []
    for _, row in df.iterrows():
        texts = splitter.split_text(row["text"])
        for chunk_idx, chunk in enumerate(texts):
            if chunk.strip():
                chunks.append(
                    {
                        "text": chunk.strip(),
                        "page_number": int(row["page_number"]),
                        "chunk_index": chunk_idx,
                    }
                )
    logger.info(f"Generated {len(chunks)} chunks from {len(df)} pages")
    return chunks


# ─── FAISS Indexing ───────────────────────────────────────────────────────────

def get_faiss_index_paths(doc_id: str) -> Tuple[str, str]:
    """Return (index_path, metadata_path) for a document."""
    base = Path(settings.faiss_index_path)
    base.mkdir(parents=True, exist_ok=True)
    return str(base / f"{doc_id}.index"), str(base / f"{doc_id}.meta.json")


def build_faiss_index(chunks: List[Dict[str, Any]], doc_id: str, filename: str) -> int:
    """Embed chunks, build FAISS index, and persist to disk. Returns chunk count."""
    model = get_embedding_model()
    texts = [c["text"] for c in chunks]

    logger.info(f"Embedding {len(texts)} chunks...")
    embeddings = model.encode(texts, batch_size=64, show_progress_bar=False)
    embeddings = np.array(embeddings, dtype=np.float32)

    # Normalize for cosine similarity (L2 on normalized = cosine)
    faiss.normalize_L2(embeddings)

    dim = embeddings.shape[1]
    index = faiss.IndexFlatL2(dim)
    index.add(embeddings)

    index_path, meta_path = get_faiss_index_paths(doc_id)
    faiss.write_index(index, index_path)

    # Persist chunk metadata alongside index
    metadata = [
        {
            "chunk_id": i,
            "doc_id": doc_id,
            "filename": filename,
            "text": chunks[i]["text"],
            "page_number": chunks[i]["page_number"],
        }
        for i in range(len(chunks))
    ]
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, ensure_ascii=False)

    logger.info(f"FAISS index saved: {index_path} ({len(chunks)} vectors, dim={dim})")
    return len(chunks)


# ─── Main Ingestion Entry Point ───────────────────────────────────────────────

def ingest_document(
    file_path: str,
    original_filename: str,
    file_type: str,
    user_id: str,
    db: Session,
) -> Document:
    """Full ingestion pipeline: extract → preprocess → chunk → embed → index → store."""
    doc_id = str(uuid.uuid4())

    # 1. Extract text
    if file_type == "pdf":
        pages = extract_text_from_pdf(file_path)
    elif file_type == "docx":
        pages = extract_text_from_docx(file_path)
    else:
        raise ValueError(f"Unsupported file type: {file_type}")

    if not pages:
        raise ValueError("No text could be extracted from the document")

    # 2. Preprocess
    df = preprocess_pages(pages)

    # 3. Chunk
    chunks = chunk_text(df)
    if not chunks:
        raise ValueError("Document produced no valid chunks after processing")

    # 4. Embed + FAISS index
    chunk_count = build_faiss_index(chunks, doc_id, original_filename)

    # 5. Store metadata in PostgreSQL
    file_size = os.path.getsize(file_path)
    doc_record = Document(
        id=uuid.UUID(doc_id),
        filename=f"{doc_id}_{original_filename}",
        original_filename=original_filename,
        file_type=file_type,
        chunk_count=chunk_count,
        file_size=file_size,
        user_id=uuid.UUID(user_id),
    )
    db.add(doc_record)
    db.commit()
    db.refresh(doc_record)

    logger.info(f"Document ingested: {original_filename} (doc_id={doc_id})")
    return doc_record


def delete_document_index(doc_id: str) -> None:
    """Remove FAISS index files for a document."""
    index_path, meta_path = get_faiss_index_paths(doc_id)
    for p in [index_path, meta_path]:
        if os.path.exists(p):
            os.remove(p)
            logger.info(f"Deleted: {p}")
