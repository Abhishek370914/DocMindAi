from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # OpenAI
    openai_api_key: str = "your_key_here"
    openai_model: str = "gpt-4o-mini"

    # Database
    postgres_url: str = "postgresql://postgres:password@db:5432/documind"

    # JWT
    jwt_secret: str = "your_jwt_secret_here"
    jwt_expire_minutes: int = 1440
    jwt_algorithm: str = "HS256"

    # FAISS
    faiss_index_path: str = "/data/faiss_index"

    # Embedding model
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"

    # RAG settings
    top_k_retrieval: int = 5
    chunk_size: int = 512
    chunk_overlap: int = 64

    # Redis
    redis_url: str = "redis://redis:6379/0"

    # Environment
    environment: str = "development"
    allowed_origins: list = ["http://localhost:3000", "http://localhost:5173"]

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    return Settings()
