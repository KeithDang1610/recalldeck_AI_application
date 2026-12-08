from app.pipeline.preprocessing import split_qa_records
from app.pipeline.batching import create_batches


def test_batches_records_within_budget():
    records = split_qa_records(
        "Question: One?\nAnswer: Short.\n\nQuestion: Two?\nAnswer: Also short."
    )
    batches = create_batches(records, token_budget=1800, model="gpt-4o-mini",
                             prompt_reserve=1200)
    assert sum(len(batch.records) for batch in batches) == 2
    assert all(batch.estimated_tokens <= 600 for batch in batches)
