from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.database.session import Base


class EvaluationRun(Base):
    """Tracks an execution of the custom multilingual evaluator against a TestRun."""

    __tablename__ = "evaluation_runs"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    test_run_id: Mapped[int] = mapped_column(
        ForeignKey("test_runs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    evaluator_model_version: Mapped[str] = mapped_column(
        String(128), nullable=False, default="untrained"
    )
    status: Mapped[str] = mapped_column(
        String(64), nullable=False, default="adapter_unavailable"
    )
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
