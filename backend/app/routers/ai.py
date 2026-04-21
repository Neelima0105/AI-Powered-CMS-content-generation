from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db import get_db
from app.dependencies import get_current_user
from app.models import AIRequestLog
from app.schemas import GenerateRequest, RewriteRequest, SummarizeRequest, AIResponse
from app.services.ai_service import (
    AIServiceError,
    generate_content,
    rewrite_content,
    summarize_content,
    generate_metadata,
    generate_tags,
)

router = APIRouter(prefix="/ai", tags=["ai"])


def log_request(db: Session, user_id: int, article_id: int | None, request_type: str, prompt: str, response: str):
    db.add(AIRequestLog(
        user_id=user_id,
        article_id=article_id,
        request_type=request_type,
        prompt=prompt,
        response=response,
    ))
    db.commit()


@router.post("/generate", response_model=AIResponse)
def ai_generate(payload: GenerateRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        result = generate_content(payload.prompt)
    except AIServiceError as e:
        raise HTTPException(status_code=400, detail=str(e))
    log_request(db, current_user.id, payload.article_id, "generate", payload.prompt, result)
    return AIResponse(result=result)


@router.post("/rewrite", response_model=AIResponse)
def ai_rewrite(payload: RewriteRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        result = rewrite_content(payload.content, payload.tone)
    except AIServiceError as e:
        raise HTTPException(status_code=400, detail=str(e))
    log_request(db, current_user.id, payload.article_id, "rewrite", payload.content, result)
    return AIResponse(result=result)


@router.post("/summarize", response_model=AIResponse)
def ai_summarize(payload: SummarizeRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        result = summarize_content(payload.content)
    except AIServiceError as e:
        raise HTTPException(status_code=400, detail=str(e))
    log_request(db, current_user.id, payload.article_id, "summarize", payload.content, result)
    return AIResponse(result=result)


@router.post("/metadata")
def ai_metadata(payload: SummarizeRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        title, meta = generate_metadata(payload.content)
    except AIServiceError as e:
        raise HTTPException(status_code=400, detail=str(e))
    result = {"title": title, "meta_description": meta}
    log_request(db, current_user.id, payload.article_id, "metadata", payload.content, str(result))
    return result


@router.post("/tags", response_model=AIResponse)
def ai_tags(payload: SummarizeRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        result = generate_tags(payload.content)
    except AIServiceError as e:
        raise HTTPException(status_code=400, detail=str(e))
    log_request(db, current_user.id, payload.article_id, "tags", payload.content, result)
    return AIResponse(result=result)
