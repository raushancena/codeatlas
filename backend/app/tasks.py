from app.worker import celery_app


@celery_app.task(name="codeatlas.health_check")
def health_check_task() -> dict[str, str]:
    """Small infrastructure smoke-test task; repository indexing comes later."""
    return {"status": "ok", "task": "codeatlas"}
