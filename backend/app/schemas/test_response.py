from datetime import datetime
from pydantic import BaseModel, ConfigDict


class TestResponseRead(BaseModel):
    """Response schema for a persisted TestResponse record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    test_run_id: int
    language: str
    generated_response: str
    created_at: datetime
