import pytest
from app.services.retry_handler import retry_call


def test_retry_call_succeeds_after_transient_failure():
    calls = {"n": 0}

    def operation():
        calls["n"] += 1
        if calls["n"] < 2:
            raise TimeoutError("temporary")
        return "ok"

    result, attempts = retry_call(operation, max_retries=2, base_delay=0)
    assert result == "ok"
    assert attempts == 1
    assert calls["n"] == 2


def test_retry_call_raises_last_error_when_exhausted():
    def operation():
        raise TimeoutError("still failing")

    with pytest.raises(TimeoutError, match="still failing"):
        retry_call(operation, max_retries=1, base_delay=0)


def test_retry_call_rejects_negative_max_retries():
    with pytest.raises(ValueError, match="non-negative"):
        retry_call(lambda: "ok", max_retries=-1, base_delay=0)
