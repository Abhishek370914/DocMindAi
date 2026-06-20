# 🧠 DocMind AI

<div align="center">

![DocMind AI](https://img.shields.io/badge/DocMind-AI-6C63FF?style=for-the-badge&logo=openai&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white)

**A powerful RAG (Retrieval-Augmented Generation) powered document intelligence system.**  
Upload your documents, ask questions, and get AI-powered answers — instantly.

</div>

---

## ✨ Features

- 📄 **Document Upload & Management** — Upload PDFs and documents with ease
- 🤖 **AI-Powered Q&A** — Ask natural language questions about your documents
- 🔍 **Semantic Search** — FAISS vector store for lightning-fast similarity search
- 📊 **Analytics Dashboard** — Visualize usage, queries, and document stats
- 🔐 **JWT Authentication** — Secure user registration and login
- ⚡ **Redis Caching** — Fast response times with intelligent caching
- 🐳 **Docker Ready** — One-command deployment with Docker Compose
- 📱 **Responsive UI** — Beautiful, modern interface built with React + Tailwind CSS

---

## 🏗️ Tech Stack

### Backend
| Layer | Technology |
|-------|-----------|
| Framework | FastAPI (Python) |
| Database | PostgreSQL + SQLAlchemy |
| Vector Store | FAISS |
| Embeddings | Sentence Transformers (`all-MiniLM-L6-v2`) |
| LLM | OpenAI GPT-4o-mini |
| Cache | Redis |
| Auth | JWT (JSON Web Tokens) |
| Migrations | Alembic |

### Frontend
| Layer | Technology |
|-------|-----------|
| Framework | React 19 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router v7 |
| Animations | Framer Motion |
| HTTP Client | Axios |
| Charts | Recharts |

---

## 📁 Project Structure

```
DocMind AI/
├── backend/
│   ├── core/
│   │   ├── config.py          # App settings & environment config
│   │   └── security.py        # JWT auth & password hashing
│   ├── models/                # SQLAlchemy database models
│   ├── routers/
│   │   ├── auth.py            # Auth endpoints (login, register)
│   │   ├── documents.py       # Document upload & management
│   │   └── query.py           # RAG query endpoints
│   ├── services/
│   │   ├── ingestion.py       # Document parsing & chunking
│   │   ├── rag.py             # RAG pipeline (retrieval + generation)
│   │   └── evaluator.py       # Response quality evaluation
│   ├── alembic/               # Database migrations
│   ├── main.py                # FastAPI app entry point
│   ├── requirements.txt       # Python dependencies
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx
│   │   │   ├── AuthPage.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Documents.tsx
│   │   │   └── Analytics.tsx
│   │   ├── components/
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── FloatingOrb.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── ScrollReveal.tsx
│   │   ├── api/               # Axios API client
│   │   ├── hooks/             # Custom React hooks
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml         # Docker Compose (DB + Redis + API)
├── .env                       # Environment variables
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (recommended)
- **OR** Python 3.11+, Node.js 18+, PostgreSQL, Redis (for manual setup)
- An [OpenAI API Key](https://platform.openai.com/api-keys)

---

### ⚙️ 1. Configure Environment Variables

Copy and edit the `.env` file in the project root:

```bash
cp .env .env.local
```

Fill in your values:

```env
OPENAI_API_KEY=sk-your-openai-api-key-here
JWT_SECRET=your-strong-random-secret-here
POSTGRES_URL=postgresql://postgres:password@db:5432/documind
REDIS_URL=redis://redis:6379/0
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
OPENAI_MODEL=gpt-4o-mini
FAISS_INDEX_PATH=/data/faiss_index
TOP_K_RETRIEVAL=5
CHUNK_SIZE=512
CHUNK_OVERLAP=64
ENVIRONMENT=development
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

---

### 🐳 Option A — Docker (Recommended)

**Step 1:** Start all backend services (DB + Redis + API):

```bash
docker-compose up --build
```

**Step 2:** In a new terminal, start the frontend:

```bash
cd frontend
npm install
npm run dev
```

---

### 🛠️ Option B — Manual Setup

#### Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate        # macOS/Linux
# .venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Run database migrations
alembic upgrade head

# Start the API server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🌐 Accessing the App

| Service | URL |
|---------|-----|
| 🖥️ Frontend | http://localhost:5173 |
| ⚡ Backend API | http://localhost:8000 |
| 📖 API Docs (Swagger) | http://localhost:8000/docs |
| 🔍 API Docs (ReDoc) | http://localhost:8000/redoc |
| 🏥 Health Check | http://localhost:8000/health |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | Login and get JWT token |

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/documents/upload` | Upload a document |
| `GET` | `/documents/` | List all documents |
| `DELETE` | `/documents/{id}` | Delete a document |

### Query (RAG)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/query/` | Ask a question about your documents |
| `GET` | `/query/history` | Get query history |

---

## 🧠 How It Works

```
User uploads PDF
      │
      ▼
Document Ingestion (ingestion.py)
  → Text extraction
  → Chunking (512 tokens, 64 overlap)
  → Sentence-Transformer embeddings
  → Stored in FAISS vector index + PostgreSQL
      │
      ▼
User asks a question
      │
      ▼
RAG Pipeline (rag.py)
  → Query embedded with same model
  → Top-K similar chunks retrieved from FAISS
  → Context + question sent to GPT-4o-mini
  → Answer returned to user
```

---

## 🔧 Development

### Run Backend Tests

```bash
cd backend
source .venv/bin/activate
python test_db.py
```

### Lint Frontend

```bash
cd frontend
npm run lint
```

### Build Frontend for Production

```bash
cd frontend
npm run build
```

---

## 📝 License

This project is licensed under the **MIT License**.

---

## 🙋‍♂️ Author

**Abhishek** — [@Abhishek370914](https://github.com/Abhishek370914)

---

<div align="center">
  <sub>Built with ❤️ using FastAPI, React, and OpenAI</sub>
</div>
