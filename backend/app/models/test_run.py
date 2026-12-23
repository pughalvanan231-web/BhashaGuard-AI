from datetime import datetime
from typing import TYPE_CHECKING
from sqlalchemy import DateTime, JSON, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.session import Base

if TYPE_CHECKING:
    from app.models.evaluation_result import EvaluationResult
    from app.models.test_response import TestResponse


class TestRun(Base):
    """Represents a multilingual GenAI stress-test run."""

    __tablename__ = "test_runs"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    test_name: Mapped[str] = mapped_column(String(255), nullable=False)
    original_prompt: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(
        String(128), nullable=False, default="General Knowledge"
    )
    selected_languages: Mapped[list[str]] = mapped_column(JSON, nullable=False)
    provider_name: Mapped[str] = mapped_column(
        String(64), nullable=False, default="ollama"
    )
    model_name: Mapped[str] = mapped_column(String(128), nullable=False)
    status: Mapped[str] = mapped_column(
        String(50), nullable=False, default="pending"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    responses: Mapped[list["TestResponse"]] = relationship(
        back_populates="test_run",
        cascade="all, delete-orphan",
    )
    evaluation_results: Mapped[list["EvaluationResult"]] = relationship(
        back_populates="test_run",
        cascade="all, delete-orphan",
    )
