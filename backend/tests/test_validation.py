import pytest
from types import SimpleNamespace
from app.pipeline.preprocessing import split_qa_records
from app.services.response_validator import build_and_validate_analysis, validate_batch_ids


def test_rejects_source_segment_not_in_answer():
    source = split_qa_records("Question: Q?\nAnswer: Original text.")[0]
    llm = SimpleNamespace(
        record_id=source.record_id,
        question_type="application",
        intent="Explain",
        flow_beats=[SimpleNamespace(title="x", content="y", anchor="z",
                                    source_segment="invented text")],
        anchors=[],
        key_chunks=[],
    )
    with pytest.raises(ValueError, match="not in original"):
        build_and_validate_analysis(source, llm)


def test_ids_must_match():
    with pytest.raises(ValueError, match="Missing IDs"):
        validate_batch_ids(["Q001", "Q002"], ["Q001"])
