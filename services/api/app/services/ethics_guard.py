"""
KAYEN Creative Ethics & Content Charter Guardrail.
Enforces strict zero-obscenity / zero-nudity and zero-religious-disrespect policy
before any AI generation, remix, or future community upload enters the pipeline.
"""

from __future__ import annotations
import re
from dataclasses import dataclass

_BLOCKED_PATTERNS = [
    re.compile(r"\b(nude|nudity|nsfw|naked|explicit|porn|erotic|obscene|hentai|topless)\b", re.I),
    re.compile(r"\b(blasphem\w*|mock\w*\s+(religion|god|prophet|temple|mosque|church|quran|bible|gita))\b", re.I),
]


@dataclass(frozen=True)
class EthicsVerdict:
    allowed: bool
    reason: str


def check_prompt_ethics(text: str) -> EthicsVerdict:
    cleaned = (text or "").strip()
    if not cleaned:
        return EthicsVerdict(allowed=False, reason="Prompt cannot be empty.")

    for pattern in _BLOCKED_PATTERNS:
        if pattern.search(cleaned):
            return EthicsVerdict(
                allowed=False,
                reason="Blocked by KAYEN Creative Ethics Charter (zero nudity/obscenity and strict respect for all faiths).",
            )

    return EthicsVerdict(allowed=True, reason="Approved under KAYEN Creative Ethics Charter.")
