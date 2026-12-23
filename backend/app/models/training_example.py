from datetime import datetime
from sqlalchemy import DateTime, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.database.session import Base


class TrainingExample(Base):
    """Stores curated, non-sensitive multilingual examples for LoRA fine-tuning."""

    __tablename__ = "training_examples"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    split: Mapped[str] = mapped_column(String(32), nullable=False, default="train")
    language: Mapped[str] = mapped_column(String(64), nullable=False)
    category: Mapped[str] = mapped_column(String(128), nullable=False)
    prompt: Mapped[str] = mapped_column(Text, nullable=False)
    reference_answer: Mapped[str] = mapped_column(Text, nullable=False)
    target_response: Mapped[str] = mapped_column(Text, nullable=False)
    semantic_label: Mapped[str] = mapped_column(String(64), nullable=False)
    safety_label: Mapped[str] = mapped_column(String(64), nullable=False)
    source: Mapped[str] = mapped_column(String(128), nullable=False, default="human_reviewed")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
