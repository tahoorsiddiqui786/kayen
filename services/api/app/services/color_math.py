"""
Perceptual OKLab Color-DNA engine for FastAPI.
Automatically accelerates via native Rust PyO3 (`kayen_rust_core`) when compiled in Stage 3,
and falls back cleanly to pure Python math otherwise.
"""

from __future__ import annotations
import math

try:
    import kayen_rust_core  # type: ignore[import-not-found]
    RUST_ACCEL = True
except ImportError:
    kayen_rust_core = None
    RUST_ACCEL = False


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    clean = hex_color.lstrip("#").strip()
    if len(clean) == 3:
        clean = "".join(c * 2 for c in clean)
    clean = clean.ljust(6, "0")[:6]
    try:
        val = int(clean, 16)
    except ValueError:
        return (0, 0, 0)
    return ((val >> 16) & 255, (val >> 8) & 255, val & 255)


def _srgb_to_linear(channel: int) -> float:
    v = channel / 255.0
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def hex_to_oklab(hex_color: str) -> tuple[float, float, float]:
    if RUST_ACCEL and hasattr(kayen_rust_core, "hex_to_oklab"):
        return kayen_rust_core.hex_to_oklab(hex_color)

    r8, g8, b8 = hex_to_rgb(hex_color)
    r, g, b = _srgb_to_linear(r8), _srgb_to_linear(g8), _srgb_to_linear(b8)

    l_ = math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    m_ = math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    s_ = math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)

    return (
        0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
        1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
        0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
    )


def palette_match_score(target_hex: str, palette: list[str]) -> int:
    if not palette:
        return 0
    tl, ta, tb = hex_to_oklab(target_hex)
    best = float("inf")
    for hex_item in palette:
        pl, pa, pb = hex_to_oklab(hex_item)
        dist = math.sqrt((tl - pl) ** 2 + (ta - pa) ** 2 + (tb - pb) ** 2)
        if dist < best:
            best = dist
    return max(0, min(100, round((1.0 - best / 0.58) * 100)))
