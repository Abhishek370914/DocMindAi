import os
import shutil
import uuid
import logging
from typing import List
from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    status,
    BackgroundTasks,
)
from pydantic import BaseModel
from sqlalchemy.orm import Session

from core.security import get_current_user
from models.database import Document
from models.session import get_db
from services.ingestion import ingest_document, delete_document_index

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/documents", tags=["documents"])

UPLOAD_DIR = Path("/tmp/documind_uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
ALLOWED_EXTENSIONS = {"pdf", "docx"}


class DocumentResponse(BaseModel):
    id: str
    filename: str
    original_filename: str
    file_type: str
    chunk_count: int
    file_size: int
    upload_time: str

    class Config:
        from_attributes = True


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    if not allowed_file(file.filename):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF and DOCX files are supported",
        )

    file_ext = file.filename.rsplit(".", 1)[1].lower()
    temp_path = UPLOAD_DIR / f"{uuid.uuid4()}.{file_ext}"

    try:
        content = await file.read()
        if len(content) > 50 * 1024 * 1024:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="File too large. Maximum size is 50MB",
            )
        with open(temp_path, "wb") as f:  # pyrefly: ignore
            f.write(content)  # pyrefly: ignore

        user_id = current_user["sub"]

        # Run ingestion pipeline (blocking for now, can be moved to background)
        doc_record = ingest_document(
            file_path=str(temp_path),
            original_filename=file.filename,
            file_type=file_ext,
            user_id=user_id,
            db=db,
        )

        return {
            "id": str(doc_record.id),
            "filename": doc_record.original_filename,
            "file_type": doc_record.file_type,
            "chunk_count": doc_record.chunk_count,
            "file_size": doc_record.file_size,
            "upload_time": doc_record.upload_time.isoformat(),
            "message": f"Document '{file.filename}' successfully indexed with {doc_record.chunk_count} chunks",
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Ingestion failed for {file.filename}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Ingestion failed: {str(e)}",
        )
    finally:
        if temp_path.exists():
            temp_path.unlink()


@router.get("/", response_model=List[dict])
def list_documents(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["sub"]
    import uuid as _uuid
    docs = (
        db.query(Document)
        .filter(Document.user_id == _uuid.UUID(user_id))
        .order_by(Document.upload_time.desc())
        .all()
    )
    return [
        {
            "id": str(d.id),
            "filename": d.original_filename,
            "file_type": d.file_type,
            "chunk_count": d.chunk_count,
            "file_size": d.file_size,
            "upload_time": d.upload_time.isoformat() if d.upload_time else None,
        }
        for d in docs
    ]


@router.delete("/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    doc_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    import uuid as _uuid
    user_id = current_user["sub"]

    try:
        doc_uuid = _uuid.UUID(doc_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid document ID")

    doc = (
        db.query(Document)
        .filter(Document.id == doc_uuid, Document.user_id == _uuid.UUID(user_id))
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Remove FAISS index files
    delete_document_index(doc_id)

    db.delete(doc)
    db.commit()
    return None
