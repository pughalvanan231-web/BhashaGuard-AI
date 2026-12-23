from datetime import datetime
from sqlalchemy import DateTime, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.database.session import Base


class ModelVersion(Base):
    """Tracks base generator models and fine-tuned LoRA evaluator versions."""

    __tablename__ = "model_versions"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(128), nullable=False)
    role: Mapped[str] = mapped_column(String(64), nullable=False)
    base_model: Mapped[str] = mapped_column(String(255), nullable=False)
    adapter_path: Mapped[str | None] = mapped_column(String(512), nullable=True)
    version_tag: Mapped[str] = mapped_column(String(64), nullable=False, default="v0.1.0")
    status: Mapped[str] = mapped_column(String(64), nullable=False, default="not_trained")
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
