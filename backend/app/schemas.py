from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str

    class Config:
        from_attributes = True


class ArticleCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    content: str = ""
    category: Optional[str] = None
    tags: Optional[str] = None


class ArticleUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    summary: Optional[str] = None
    meta_description: Optional[str] = None
    status: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[str] = None


class ArticleOut(BaseModel):
    id: int
    title: str
    content: str
    summary: Optional[str]
    meta_description: Optional[str]
    status: str
    category: Optional[str]
    tags: Optional[str]
    author_id: int

    class Config:
        from_attributes = True


class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=5)
    article_id: Optional[int] = None


class RewriteRequest(BaseModel):
    content: str = Field(min_length=5)
    tone: str = Field(min_length=3, max_length=50)
    article_id: Optional[int] = None


class SummarizeRequest(BaseModel):
    content: str = Field(min_length=5)
    article_id: Optional[int] = None


class AIResponse(BaseModel):
    result: str
