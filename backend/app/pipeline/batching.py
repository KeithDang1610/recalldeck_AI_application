from dataclasses import dataclass
from app.pipeline.preprocessing import ParsedSourceRecord
from app.services.token_estimator import estimate_tokens


@dataclass
class RecordBatch:
    batch_id: str
    records: list[ParsedSourceRecord]
    estimated_tokens: int


def create_batches(records: list[ParsedSourceRecord], token_budget: int,
                   model: str, prompt_reserve: int = 1200) -> list[RecordBatch]:
    usable_budget = max(500, token_budget - prompt_reserve)
    batches: list[RecordBatch] = []
    current: list[ParsedSourceRecord] = []
    current_tokens = 0

    for record in records:
        cost = estimate_tokens(
            f"ID: {record.record_id}\nQuestion: {record.question}\nAnswer: {record.answer}",
            model,
        )
        if cost > usable_budget:
            raise ValueError(
                f"{record.record_id} is too large for the current token budget "
                f"({cost} > {usable_budget})."
            )
        if current and current_tokens + cost > usable_budget:
            batches.append(RecordBatch(f"B{len(batches)+1:03d}", current, current_tokens))
            current, current_tokens = [], 0
        current.append(record)
        current_tokens += cost

    if current:
        batches.append(RecordBatch(f"B{len(batches)+1:03d}", current, current_tokens))
    return batches
