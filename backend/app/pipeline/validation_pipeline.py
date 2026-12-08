from app.services.response_validator import validate_batch_ids


def validate_response_ids(expected_ids: list[str], parsed_output) -> None:
    validate_batch_ids(expected_ids, [item.record_id for item in parsed_output.records])
