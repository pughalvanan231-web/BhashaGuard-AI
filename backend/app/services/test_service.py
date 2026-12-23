from fastapi import status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from app.core.exceptions import AppError
from app.models.test_response import TestResponse
from app.models.test_run import TestRun
from app.schemas.test_run import TestRunCreate


def create_test_run(db: Session, payload: TestRunCreate) -> TestRun:
    """Persist a new TestRun record in PostgreSQL."""
    try:
        test_run = TestRun(
            test_name=payload.test_name.strip(),
            original_prompt=payload.original_prompt.strip(),
            category=payload.category.strip(),
            selected_languages=payload.selected_languages,
            provider_name=payload.provider_name,
            model_name=payload.model_name.strip(),
            status="pending",
        )
        db.add(test_run)
        db.commit()
        db.refresh(test_run)
        return test_run
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppError(
            "Unable to save test run to the database.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        ) from exc


def list_test_runs(db: Session, limit: int = 50, offset: int = 0) -> list[TestRun]:
    """Return paginated TestRun records ordered by newest first."""
    try:
        stmt = (
            select(TestRun)
            .order_by(TestRun.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(db.scalars(stmt).all())
    except SQLAlchemyError as exc:
        raise AppError(
            "Unable to fetch test runs from the database.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        ) from exc


def get_test_run_by_id(db: Session, test_id: int) -> TestRun:
    """Fetch a single TestRun by ID or raise 404."""
    try:
        test_run = db.get(TestRun, test_id)
    except SQLAlchemyError as exc:
        raise AppError(
            "Unable to query test run from the database.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        ) from exc

    if test_run is None:
        raise AppError(
            f"TestRun with id={test_id} was not found.",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return test_run


def delete_test_run(db: Session, test_id: int) -> None:
    """Delete a TestRun by ID or raise 404."""
    test_run = get_test_run_by_id(db, test_id)
    try:
        db.delete(test_run)
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppError(
            "Unable to delete test run from the database.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        ) from exc


def list_test_responses(db: Session, test_id: int) -> list[TestResponse]:
    """Return saved TestResponse records for a given TestRun, or raise 404."""
    get_test_run_by_id(db, test_id)
    try:
        stmt = (
            select(TestResponse)
            .where(TestResponse.test_run_id == test_id)
            .order_by(TestResponse.created_at.asc())
        )
        return list(db.scalars(stmt).all())
    except SQLAlchemyError as exc:
        raise AppError(
            "Unable to fetch test responses from the database.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        ) from exc
