from pydantic import BaseModel, Field
from app.schemas.recall_card import RecallCard


class ParseSummary(BaseModel):
    total: int
    validated: int
    failed: int
    needs_review: int = 0


class ParseResponse(BaseModel):
    job_id: str
    status: str
    summary: ParseSummary
    records: list[RecallCard] = Field(default_factory=list)
    errors: list[str] = Field(default_factory=list)
