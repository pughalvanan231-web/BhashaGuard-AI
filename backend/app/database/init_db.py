from sqlalchemy import text
from app.database.session import Base, check_database_connection, engine
from app.models import (  # noqa: F401 - register all ORM models
    EvaluationResult,
    EvaluationRun,
    ModelVersion,
    TestResponse,
    TestRun,
    TrainingExample,
)


def init_db() -> None:
    """Verify database connectivity, create missing tables, and apply safe column updates."""
    check_database_connection()
    Base.metadata.create_all(bind=engine)
    with engine.begin() as conn:
        conn.execute(
            text(
                "ALTER TABLE test_runs "
                "ADD COLUMN IF NOT EXISTS category VARCHAR(128) NOT NULL DEFAULT 'General Knowledge';"
            )
        )
        conn.execute(
            text(
                "ALTER TABLE test_runs "
                "ADD COLUMN IF NOT EXISTS provider_name VARCHAR(64) NOT NULL DEFAULT 'ollama';"
            )
        )
        conn.execute(
            text(
                "ALTER TABLE evaluation_results "
                "ADD COLUMN IF NOT EXISTS status VARCHAR(64) NOT NULL DEFAULT 'pending';"
            )
        )
        conn.execute(
            text(
                "ALTER TABLE evaluation_results "
                "ADD COLUMN IF NOT EXISTS details JSON;"
            )
        )


if __name__ == "__main__":
    try:
        init_db()
        print("Database connection verified and tables initialized successfully.")
    except RuntimeError as err:
        print(f"Database initialization failed: {err}")
        raise SystemExit(1)
