from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db import Base, engine
from app.config import settings
from app.routers import auth, articles, ai

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Powered CMS API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(articles.router)
app.include_router(ai.router)


@app.get("/")
def root():
    return {"message": "AI Powered CMS API is running"}
