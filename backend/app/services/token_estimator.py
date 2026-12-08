from functools import lru_cache


@lru_cache(maxsize=8)
def _encoding_for_model(model: str):
    try:
        import tiktoken
        try:
            return tiktoken.encoding_for_model(model)
        except KeyError:
            return tiktoken.get_encoding("cl100k_base")
    except Exception:
        return None


def estimate_tokens(text: str, model: str = "gpt-4o-mini") -> int:
    encoding = _encoding_for_model(model)
    if encoding:
        return len(encoding.encode(text))
    # Conservative fallback for mixed English/Vietnamese text.
    return max(1, (len(text) + 2) // 3)
