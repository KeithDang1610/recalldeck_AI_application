from pydantic import BaseModel, Field


class ParseOptions(BaseModel):
    extract_flow_beats: bool = True
    extract_anchors: bool = True
    extract_key_chunks: bool = True


class ParseRequest(BaseModel):
    raw_text: str = Field(min_length=1, max_length=200_000)
    options: ParseOptions = Field(default_factory=ParseOptions)


class RetryRequest(BaseModel):
    record_ids: list[str] = Field(min_length=1)
