import pytest
from app.pipeline.preprocessing import split_qa_records, PreprocessingError


def test_splits_multiple_records_and_assigns_ids():
    raw = """Question: First question?
Answer: First answer.

Question: Second question?
Answer: Second answer."""
    records = split_qa_records(raw)
    assert [r.record_id for r in records] == ["Q001", "Q002"]
    assert records[0].question == "First question?"
    assert records[1].answer == "Second answer."
    assert records[0].source_position.end <= records[1].source_position.start


def test_accepts_short_labels():
    records = split_qa_records("Q: What?\nA: This is it.")
    assert len(records) == 1


def test_missing_answer_raises():
    with pytest.raises(PreprocessingError, match="Missing Answer"):
        split_qa_records("Question: What is this?")


def test_empty_answer_raises():
    with pytest.raises(PreprocessingError, match="empty"):
        split_qa_records("Question: What?\nAnswer:   ")


def test_unrecognized_input_raises():
    with pytest.raises(PreprocessingError):
        split_qa_records("Just some text without labels")
