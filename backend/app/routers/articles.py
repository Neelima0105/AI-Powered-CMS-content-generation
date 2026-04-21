from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Article, ArticleVersion
from app.schemas import ArticleCreate, ArticleUpdate, ArticleOut
from app.dependencies import get_current_user

router = APIRouter(prefix="/articles", tags=["articles"])


def create_version(db: Session, article: Article, modified_by: int):
    version_count = db.query(ArticleVersion).filter(ArticleVersion.article_id == article.id).count()
    version = ArticleVersion(
        article_id=article.id,
        version_number=version_count + 1,
        title=article.title,
        content=article.content,
        modified_by=modified_by,
    )
    db.add(version)


@router.get("", response_model=list[ArticleOut])
def list_articles(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return db.query(Article).filter(Article.author_id == current_user.id).order_by(Article.id.desc()).all()


@router.post("", response_model=ArticleOut)
def create_article(payload: ArticleCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    article = Article(
        title=payload.title,
        content=payload.content,
        category=payload.category,
        tags=payload.tags,
        author_id=current_user.id,
    )
    db.add(article)
    db.commit()
    db.refresh(article)
    create_version(db, article, current_user.id)
    db.commit()
    return article


@router.get("/{article_id}", response_model=ArticleOut)
def get_article(article_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    article = db.query(Article).filter(Article.id == article_id, Article.author_id == current_user.id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return article


@router.put("/{article_id}", response_model=ArticleOut)
def update_article(article_id: int, payload: ArticleUpdate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    article = db.query(Article).filter(Article.id == article_id, Article.author_id == current_user.id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(article, field, value)

    db.commit()
    db.refresh(article)
    create_version(db, article, current_user.id)
    db.commit()
    db.refresh(article)
    return article


@router.delete("/{article_id}")
def delete_article(article_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    article = db.query(Article).filter(Article.id == article_id, Article.author_id == current_user.id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    db.delete(article)
    db.commit()
    return {"message": "Article deleted successfully"}


@router.post("/{article_id}/publish", response_model=ArticleOut)
def publish_article(article_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    article = db.query(Article).filter(Article.id == article_id, Article.author_id == current_user.id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    article.status = "published"
    db.commit()
    db.refresh(article)
    create_version(db, article, current_user.id)
    db.commit()
    db.refresh(article)
    return article


@router.get("/{article_id}/versions")
def get_versions(article_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    article = db.query(Article).filter(Article.id == article_id, Article.author_id == current_user.id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    versions = (
        db.query(ArticleVersion)
        .filter(ArticleVersion.article_id == article_id)
        .order_by(ArticleVersion.version_number.desc())
        .all()
    )
    return [
        {
            "id": v.id,
            "version_number": v.version_number,
            "title": v.title,
            "content": v.content,
            "modified_by": v.modified_by,
            "created_at": v.created_at,
        }
        for v in versions
    ]
