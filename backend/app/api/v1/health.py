from fastapi import APIRouter, Depends
from redis import Redis
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db

router = APIRouter(tags=["health"])


@router.get("/health")
def health():
    return {"status": "ok", "service": "codeatlas-api"}


@router.get("/health/ready")
def readiness(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    redis_client = Redis.from_url(settings.redis_url, socket_connect_timeout=2)
    try:
        redis_client.ping()
    finally:
        redis_client.close()
    return {"status": "ready", "database": "ok", "redis": "ok"}
