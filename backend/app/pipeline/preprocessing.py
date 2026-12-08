
import re
from dataclasses import dataclass

from app.schemas.processing_metadata import SourcePosition
from app.utils.id_generator import make_record_id, make_source_hash
from app.utils.text_normalizer import normalize_text


class PreprocessingError(ValueError):
    pass


@dataclass
class ParsedSourceRecord:
    record_id: str
    question: str
    answer: str
    source_position: SourcePosition
    source_hash: str


_QUESTION = re.compile(r"(?im)^\s*Q\s*:\s*(.*)$")
_ANSWER = re.compile(r"(?im)^\s*A\s*:\s*(.*)$")


def split_qa_records(raw_text: str) -> list[ParsedSourceRecord]:
    """Split repeated Question:/Answer: blocks and retain normalized offsets."""

    text = normalize_text(raw_text)

    if not text:
        raise PreprocessingError("Input is empty after normalization.")

    q_matches = list(_QUESTION.finditer(text))

    if not q_matches:
        raise PreprocessingError("Could not find Question:/Q: labels.")

    records = []

    for idx, q_match in enumerate(q_matches):
        block_start = q_match.start()
        block_end = (
            q_matches[idx + 1].start()
            if idx + 1 < len(q_matches)
            else len(text)
        )

        block = text[block_start:block_end]

        local_q = _QUESTION.search(block)
        local_a = _ANSWER.search(block)

        if not local_q:
            continue

        if not local_a:
            raise PreprocessingError(
                f"Missing Answer for question block {idx + 1}."
            )

        # Include text on the same line as Question:
        question_inline = local_q.group(1).strip()

        # Also support questions spanning multiple lines.
        question_continuation = block[
            local_q.end():local_a.start()
        ].strip()

        question = "\n".join(
            part for part in [
                question_inline,
                question_continuation
            ] if part
        )

        # Include text on the same line as Answer:
        answer_inline = local_a.group(1).strip()

        # Also support multi-paragraph answers.
        answer_continuation = block[local_a.end():].strip()

        answer = "\n".join(
            part for part in [
                answer_inline,
                answer_continuation
            ] if part
        )

        answer = re.sub(
            r"\n\s*[-=]{3,}\s*$",
            "",
            answer
        ).strip()

        if not question:
            raise PreprocessingError(
                f"Question {idx + 1} is empty."
            )

        if not answer:
            raise PreprocessingError(
                f"Answer for question {idx + 1} is empty."
            )

        records.append(
            ParsedSourceRecord(
                record_id=make_record_id(len(records) + 1),
                question=question,
                answer=answer,
                source_position=SourcePosition(
                    start=block_start,
                    end=block_end
                ),
                source_hash=make_source_hash(question, answer),
            )
        )

    if not records:
        raise PreprocessingError(
            "No complete Question/Answer records were found."
        )

    return records
