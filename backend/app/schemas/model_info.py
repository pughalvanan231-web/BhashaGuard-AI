from pydantic import BaseModel


class ModelInfo(BaseModel):
    """Metadata describing an AI model available for evaluation."""

    id: str
    name: str
    provider: str
    supported_languages: list[str]
    status: str


class LanguageInfo(BaseModel):
    """Metadata describing a supported prototype language."""

    code: str
    name: str
    script: str
    role: str
