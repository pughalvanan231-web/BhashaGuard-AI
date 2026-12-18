from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Schema for the health check endpoint."""

    status: str
    app: str
    version: str
    environment: str
