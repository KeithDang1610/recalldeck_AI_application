
import re
import unicodedata


def normalize_text(text: str) -> str:
    """Normalize line endings and whitespace without rewriting words."""

    text = unicodedata.normalize("NFC", text or "")

    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = text.replace("\u00a0", " ")

    lines = [
        re.sub(r"[ \t]+", " ", line).strip()
        for line in text.split("\n")
    ]

    normalized = "\n".join(lines)
    normalized = re.sub(r"\n{3,}", "\n\n", normalized)

    return normalized.strip()
