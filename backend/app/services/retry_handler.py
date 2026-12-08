import time
from collections.abc import Callable


RETRYABLE_ERROR_TYPES = {"timeout", "rate_limit", "connection_error", "invalid_json",
                         "missing_required_field", "source_mismatch", "empty_analysis"}


def retry_call(operation: Callable, max_retries: int, base_delay: float = 0.5):
    """Retry transient/repairable failures with exponential backoff."""
    if max_retries < 0:
        raise ValueError("max_retries must be non-negative.")

    last_error: Exception | None = None
    for attempt in range(max_retries + 1):
        try:
            return operation(), attempt
        except Exception as exc:
            last_error = exc
            if attempt >= max_retries:
                break
            time.sleep(base_delay * (2 ** attempt))

    if last_error is None:
        raise RuntimeError("retry_call failed without capturing an exception.")
    raise last_error
