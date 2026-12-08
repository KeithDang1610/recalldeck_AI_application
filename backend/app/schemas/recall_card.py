from pydantic import BaseModel, Field
from app.schemas.processing_metadata import SourcePosition, ProcessingMetadata


class OriginalQA(BaseModel):
    question: str
    answer: str


class FlowBeat(BaseModel):
    beat_id: str
    title: str
    content: str
    anchor: str
    source_segment: str


class Anchor(BaseModel):
    text: str
    source_segment: str


class KeyChunk(BaseModel):
    phrase: str
    meaning: str
    source_segment: str


class RecallAnalysis(BaseModel):
    question_type: str = "unknown"
    intent: str = ""
    flow_beats: list[FlowBeat] = Field(default_factory=list)
    anchors: list[Anchor] = Field(default_factory=list)
    key_chunks: list[KeyChunk] = Field(default_factory=list)
    answer_blueprint: list[str] = Field(default_factory=list)


class RecallCard(BaseModel):
    record_id: str
    original: OriginalQA
    analysis: RecallAnalysis = Field(default_factory=RecallAnalysis)
    metadata: ProcessingMetadata
    source_position: SourcePosition
