import json
import logging
from pydantic import BaseModel, Field
from app.core.config import get_settings
from app.prompts.parse_qa_prompt import SYSTEM_PROMPT, build_user_prompt

logger = logging.getLogger(__name__)


class LLMBeat(BaseModel):
    title: str
    content: str
    anchor: str
    source_segment: str


class LLMAnchor(BaseModel):
    text: str
    source_segment: str


class LLMKeyChunk(BaseModel):
    phrase: str
    meaning: str
    source_segment: str


class LLMRecordAnalysis(BaseModel):
    record_id: str
    question_type: str
    intent: str
    flow_beats: list[LLMBeat] = Field(default_factory=list)
    anchors: list[LLMAnchor] = Field(default_factory=list)
    key_chunks: list[LLMKeyChunk] = Field(default_factory=list)


class LLMParseOutput(BaseModel):
    records: list[LLMRecordAnalysis]



class LLMParser:
    def __init__(self) -> None:
        settings = get_settings()

        if not settings.gemini_api_key:
            raise RuntimeError("GEMINI_API_KEY is not configured.")

        from google import genai
        from google.genai import types

        self.client = genai.Client(
            api_key=settings.gemini_api_key
        )
        self.types = types
        self.model = settings.gemini_model
        self.max_output_tokens = settings.max_output_tokens

    def parse(self, records: list[dict], options: dict) -> LLMParseOutput:
        prompt = build_user_prompt(records, options)

        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=[
                    SYSTEM_PROMPT,
                    prompt,
                ],
                config=self.types.GenerateContentConfig(
                    temperature=0,
                    max_output_tokens=self.max_output_tokens,
                    response_mime_type="application/json",
                    response_schema=LLMParseOutput,
                ),
            )

            content = response.text

            if not content:
                raise ValueError("Gemini returned an empty response.")

            return LLMParseOutput.model_validate_json(content)

        except Exception as exc:
            logger.exception("Gemini parsing failed")
            raise ValueError(
                f"Invalid Gemini response: {exc}"
            ) from exc
