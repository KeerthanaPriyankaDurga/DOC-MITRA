
import re
from decimal import Decimal


def segment(text: str) -> dict:
    """Split transcribed text into numbered segments with page numbers."""
    segs, page, n = {}, 1, 0

    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue

        m = re.match(r"^PAGE\s+(\d+)\s*$", line, re.I)
        if m:
            page = int(m.group(1))
            continue

        n += 1
        segs[f"S{n}"] = {"page": page, "text": line}

    return segs


def numbered(segs: dict) -> str:
    """Convert segments into numbered source lines."""
    return "\n".join(
        f"[{k}] (p{v['page']}) {v['text']}"
        for k, v in segs.items()
    )


def ids_valid(ids, segs) -> bool:
    """Check whether all supplied evidence IDs exist."""
    return bool(ids) and all(i in segs for i in ids)


def cited(ids, segs):
    """Return the original text and page for valid evidence IDs."""
    return [
        (i, segs[i]["page"], segs[i]["text"])
        for i in ids
        if i in segs
    ]


def numbers_ok(value: str, ids, segs) -> bool:
    """Every number in the displayed value must appear as a whole number in the cited source text."""

    token = r"\d{1,3}(?:,\d{2,3})+(?:\.\d+)?|\d+(?:\.\d+)?"

    def norm(n: str) -> str:
        return format(Decimal(n.replace(",", "")).normalize(), "f")

    src = " ".join(
        segs[i]["text"]
        for i in ids
        if i in segs
    )

    src_nums = {norm(n) for n in re.findall(token, src)}
    val_nums = {norm(n) for n in re.findall(token, value)}

    return val_nums.issubset(src_nums)


def clean_due(due, ids, segs):
    """Keep a due date only if its numbers appear in the cited source lines."""

    if not due or not due.strip():
        return None

    # Do not accept missing or invalid evidence IDs.
    if not ids_valid(ids, segs):
        return None

    # Reject dates or numbers not supported by the cited lines.
    if re.search(r"\d", due) and not numbers_ok(due, ids, segs):
        return None

    return due.strip()


def suggestion_ok(text, segs) -> bool:
    """Reject suggestions containing numbers absent from the document."""

    if not text or not text.strip():
        return False

    return numbers_ok(text, list(segs.keys()), segs)
