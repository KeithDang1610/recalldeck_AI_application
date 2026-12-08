import logging
import uuid
from datetime import datetime, timezone
from app.core.config import get_settings
from app.pipeline.preprocessing import split_qa_records
from app.pipeline.batching import create_batches
from app.pipeline.validation_pipeline import validate_response_ids
from app.schemas.recall_card import RecallCard, OriginalQA, RecallAnalysis
from app.schemas.processing_metadata import ProcessingMetadata
from app.schemas.parsing_result import ParseResponse, ParseSummary
from app.services.llm_parser import LLMParser
from app.services.response_validator import build_and_validate_analysis
from app.services.retry_handler import retry_call

logger = logging.getLogger(__name__)


def run_parse_pipeline(raw_text: str, options: dict) -> ParseResponse:
    settings = get_settings()
    source_records = split_qa_records(raw_text)
    batches = create_batches(source_records, settings.max_batch_tokens,
                             settings.gemini_model)
    parser = LLMParser()
    results: dict[str, RecallCard] = {}

    for batch in batches:
        for source in batch.records:
            results[source.record_id] = RecallCard(
                record_id=source.record_id,
                original=OriginalQA(question=source.question, answer=source.answer),
                analysis=RecallAnalysis(),
                metadata=ProcessingMetadata(
                    status="processing", batch_id=batch.batch_id,
                    source_hash=source.source_hash,
                ),
                source_position=source.source_position,
            )

        payload = [
            {"record_id": r.record_id, "question": r.question, "answer": r.answer}
            for r in batch.records
        ]

        try:
            parsed, attempts = retry_call(
                lambda: parser.parse(payload, options),
                settings.max_retries,
            )
            validate_response_ids([r.record_id for r in batch.records], parsed)
            parsed_by_id = {item.record_id: item for item in parsed.records}
        except Exception as exc:
            logger.exception("Batch %s failed", batch.batch_id)
            for source in batch.records:
                card = results[source.record_id]
                card.metadata.status = "failed"
                card.metadata.attempt = settings.max_retries + 1
                card.metadata.error_type = getattr(exc, "error_type", "llm_or_batch_error")
                card.metadata.last_error = str(exc)[:1000]
            continue

        # Validate and retry each record independently after the shared model call.
        for source in batch.records:
            card = results[source.record_id]
            item = parsed_by_id[source.record_id]
            try:
                analysis = build_and_validate_analysis(source, item)
                card.analysis = analysis
                card.metadata.status = "validated"
                card.metadata.attempt = attempts + 1
                card.metadata.processed_at = datetime.now(timezone.utc)
            except Exception as first_exc:
                card.metadata.attempt = attempts + 1
                card.metadata.error_type = getattr(first_exc, "error_type", "validation_error")
                card.metadata.last_error = str(first_exc)[:1000]
                # Targeted single-record retry, not a retry of the entire batch.
                try:
                    repaired, retry_attempts = retry_call(
                        lambda: parser.parse(
                            [{"record_id": source.record_id,
                              "question": source.question, "answer": source.answer}],
                            options,
                        ),
                        settings.max_retries,
                    )
                    validate_response_ids([source.record_id], repaired)
                    card.analysis = build_and_validate_analysis(source, repaired.records[0])
                    card.metadata.status = "validated"
                    card.metadata.attempt += retry_attempts + 1
                    card.metadata.error_type = None
                    card.metadata.last_error = None
                    card.metadata.processed_at = datetime.now(timezone.utc)
                except Exception as retry_exc:
                    card.metadata.status = "needs_review"
                    card.metadata.error_type = getattr(retry_exc, "error_type", "validation_error")
                    card.metadata.last_error = str(retry_exc)[:1000]

    cards = list(results.values())
    validated = sum(c.metadata.status == "validated" for c in cards)
    failed = sum(c.metadata.status == "failed" for c in cards)
    needs_review = sum(c.metadata.status == "needs_review" for c in cards)
    status = "completed" if validated == len(cards) else "completed_with_errors"
    return ParseResponse(
        job_id=f"JOB-{uuid.uuid4().hex[:10].upper()}",
        status=status,
        summary=ParseSummary(total=len(cards), validated=validated,
                            failed=failed, needs_review=needs_review),
        records=cards,
    )
