# ============================================================
# IT Security & Compliance Scanner
# password_checker.py - Checks password strength and compliance policies
# ============================================================

import re

# ---------------------------------------------------------------------------
# Pre-compiled regex patterns — compiled once at import time for efficiency,
# rather than re-compiling on every function call.
# ---------------------------------------------------------------------------
_RE_UPPERCASE: re.Pattern = re.compile(r"[A-Z]")
_RE_DIGIT: re.Pattern     = re.compile(r"[0-9]")
_RE_SPECIAL: re.Pattern   = re.compile(r"[!@#$%^&*]")

# Strength rating boundaries keyed by minimum score required (checked in order)
_STRENGTH_THRESHOLDS: list[tuple[int, str]] = [
    (4, "Strong"),
    (2, "Medium"),
    (0, "Weak"),
]


def check_password_strength(password: str) -> str:
    """
    Evaluates password strength against four criteria and returns a rating.

    Scoring (+1 per criterion met):
        1. Length is at least 8 characters
        2. Contains at least one uppercase letter  [A-Z]
        3. Contains at least one digit             [0-9]
        4. Contains at least one special character [!@#$%^&*]

    Rating:
        4 points  → "Strong"
        2–3 points → "Medium"
        0–1 points → "Weak"

    Args:
        password (str): The password string to evaluate.

    Returns:
        str: One of "Weak", "Medium", or "Strong".
    """
    score: int = sum([
        len(password) >= 8,
        bool(_RE_UPPERCASE.search(password)),
        bool(_RE_DIGIT.search(password)),
        bool(_RE_SPECIAL.search(password)),
    ])

    for min_score, rating in _STRENGTH_THRESHOLDS:
        if score >= min_score:
            return rating

    return "Weak"  # Unreachable, but satisfies the return type checker

