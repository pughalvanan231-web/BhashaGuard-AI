from app.database.session import Base, check_database_connection, engine
from app.models.test_run import TestRun  # noqa: F401 - register model metadata


def init_db() -> None:
    """Verify database connectivity and create all registered tables."""
    check_database_connection()
    Base.metadata.create_all(bind=engine)


if __name__ == "__main__":
    try:
        init_db()
        print("Database connection verified and tables initialized successfully.")
    except RuntimeError as err:
        print(f"Database initialization failed: {err}")
        raise SystemExit(1)
