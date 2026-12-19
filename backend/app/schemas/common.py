from typing import Generic, TypeVar
from pydantic import BaseModel

T = TypeVar("T")


class APIResponse(BaseModel, Generic[T]):
    """Consistent JSON response wrapper for API endpoints."""

    success: bool = True
    message: str
    data: T | None = None
