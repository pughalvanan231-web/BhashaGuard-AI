from sqlalchemy import text
from app.database.session import Base, check_database_connection, engine
from app.models import EvaluationResult, TestResponse, TestRun  # noqa: F401


def init_db() -> None:
    """Verify database connectivity, create missing tables, and apply safe column updates."""
    check_database_connection()
    Base.metadata.create_all(bind=engine)
    # Safely add `category` column if `test_runs` was created in an earlier phase
    with engine.begin() as conn:
        conn.execute(
            text(
                "ALTER TABLE test_runs "
                "ADD COLUMN IF NOT EXISTS category VARCHAR(128) NOT NULL DEFAULT 'General Knowledge';"
            )
        )


if __name__ == "__main__":
    try:
        init_db()
        print("Database connection verified and tables initialized successfully.")
    except RuntimeError as err:
        print(f"Database initialization failed: {err}")
        raise SystemExit(1)
