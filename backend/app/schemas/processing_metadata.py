from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


ProcessingStatus = Literal["pending", "processing", "validated", "failed", "needs_review"]


class SourcePosition(BaseModel):
    start: int = Field(ge=0)
    end: int = Field(ge=0)


class ProcessingMetadata(BaseModel):
    status: ProcessingStatus = "pending"
    batch_id: str | None = None
    attempt: int = 0
    error_type: str | None = None
    last_error: str | None = None
    source_hash: str
    processed_at: datetime | None = None
    validation_warnings: list[str] = Field(default_factory=list)
