from app.schemas.recall_card import RecallAnalysis, FlowBeat, Anchor, KeyChunk
from app.pipeline.preprocessing import ParsedSourceRecord


class RecordValidationError(ValueError):
    def __init__(self, error_type: str, message: str):
        self.error_type = error_type
        super().__init__(message)


def build_and_validate_analysis(source: ParsedSourceRecord, llm_record) -> RecallAnalysis:
    if llm_record.record_id != source.record_id:
        raise RecordValidationError("record_id_mismatch", "Returned record ID does not match input.")

    answer = source.answer
    beats = []
    for index, item in enumerate(llm_record.flow_beats, start=1):
        if not item.source_segment or item.source_segment not in answer:
            raise RecordValidationError(
                "source_mismatch", f"Flow beat {index} source_segment is not in original answer."
            )
        beats.append(FlowBeat(
            beat_id=f"{source.record_id}-B{index:02d}",
            title=item.title,
            content=item.content,
            anchor=item.anchor,
            source_segment=item.source_segment,
        ))

    anchors = []
    for item in llm_record.anchors:
        if not item.source_segment or item.source_segment not in answer:
            raise RecordValidationError("source_mismatch", "Anchor source_segment is not in original answer.")
        anchors.append(Anchor(text=item.text, source_segment=item.source_segment))

    chunks = []
    for item in llm_record.key_chunks:
        if not item.source_segment or item.source_segment not in answer:
            raise RecordValidationError("source_mismatch", "Key chunk source_segment is not in original answer.")
        chunks.append(KeyChunk(
            phrase=item.phrase, meaning=item.meaning, source_segment=item.source_segment
        ))

    if not beats and not anchors and not chunks:
        raise RecordValidationError("empty_analysis", "The model returned no usable extracted content.")

    return RecallAnalysis(
        question_type=llm_record.question_type,
        intent=llm_record.intent,
        flow_beats=beats,
        anchors=anchors,
        key_chunks=chunks,
    )


def validate_batch_ids(expected_ids: list[str], returned_ids: list[str]) -> None:
    if len(returned_ids) != len(set(returned_ids)):
        raise RecordValidationError("duplicate_record_id", "LLM returned duplicate record IDs.")
    if set(expected_ids) != set(returned_ids):
        missing = sorted(set(expected_ids) - set(returned_ids))
        extra = sorted(set(returned_ids) - set(expected_ids))
        raise RecordValidationError(
            "record_count_mismatch", f"Missing IDs: {missing}; unexpected IDs: {extra}"
        )
