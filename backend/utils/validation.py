import re

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def is_valid_email(email: str) -> bool:
    return bool(email) and bool(EMAIL_RE.match(email))


def is_valid_password(pw: str) -> bool:
    return bool(pw) and len(pw) >= 6


def require_fields(data: dict, fields: list[str]) -> str | None:
    """Returns an error message if any field is missing/empty, else None."""
    for f in fields:
        if data.get(f) in (None, "", []):
            return f"Missing required field: {f}"
    return None


def allowed_file(filename: str, allowed_ext: set) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in allowed_ext
