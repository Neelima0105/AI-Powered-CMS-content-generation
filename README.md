# AI Powered CMS

A fully runnable starter repo for an AI-powered content management system with:
- FastAPI backend
- PostgreSQL database
- JWT authentication
- Article CRUD
- AI draft generation, rewriting, summarization, metadata, and tag generation
- Next.js frontend
- Docker Compose setup

## Project Structure

```text
ai-powered-cms/
├── backend/
├── frontend/
├── docker-compose.yml
└── README.md
```

## Features

- Register and log in
- Create, edit, delete, and publish articles
- Generate article drafts from prompts
- Rewrite content in a professional tone
- Generate summaries, metadata, and tags
- Track article version history

## Prerequisites

- Docker and Docker Compose

## Quick Start with Docker

### 1. Copy environment files

```bash
cp backend/.env backend/.env
cp frontend/.env.local frontend/.env.local
```

### 2. Add your OpenAI API key

Edit `backend/.env` and set:

```env
OPENAI_API_KEY=your_real_api_key_here
```

### 3. Start the app

```bash
docker compose up --build
```

### 4. Open the app

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API docs: http://localhost:8000/docs

## Local Run Without Docker

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # mac/linux
venv\Scripts\activate      # windows
pip install -r requirements.txt
cp .env .env
# update DATABASE_URL and OPENAI_API_KEY if needed
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
cp .env.local .env.local
npm run dev
```

## Default Notes

- PostgreSQL runs on port `5432`
- Backend runs on port `8000`
- Frontend runs on port `3000`
- Tables are auto-created on backend startup using SQLAlchemy `create_all`

## API Endpoints

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

### Articles
- `GET /articles`
- `POST /articles`
- `GET /articles/{id}`
- `PUT /articles/{id}`
- `DELETE /articles/{id}`
- `POST /articles/{id}/publish`
- `GET /articles/{id}/versions`

### AI
- `POST /ai/generate`
- `POST /ai/rewrite`
- `POST /ai/summarize`
- `POST /ai/metadata`
- `POST /ai/tags`

## Example Prompt

```text
Write a blog post about how AI improves enterprise content workflows in a modern CMS.
```

## Recommended Next Improvements

- Add role-based publish permissions for editor/admin only
- Add rich text editor
- Add semantic search with embeddings
- Add analytics dashboard
- Add tests and CI/CD
- Add article scheduling and approval flow

## Portfolio Pitch

This project demonstrates how to combine CMS architecture with applied AI engineering. It shows full-stack implementation, authenticated workflows, structured API design, LLM integration, and version-aware editorial operations in a realistic enterprise-style product.
