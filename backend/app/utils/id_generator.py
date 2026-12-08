import hashlib


def make_record_id(index: int) -> str:
    return f"Q{index:03d}"


def make_source_hash(question: str, answer: str) -> str:
    payload = f"{question}\0{answer}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()
