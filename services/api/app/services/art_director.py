"""
KAYEN AI Art Director & Cinematography Color-Science Critic.
Computes perceptual OKLab lightness, chroma, and hue spread across a plate's Color-DNA
to classify visual harmony, recommend optical rigs & GLSL LUTs, and craft editorial notes.
"""

from __future__ import annotations
import math
from app.services.color_math import RUST_ACCEL, hex_to_oklab


def _hue_deg(a: float, b: float) -> float:
    deg = math.degrees(math.atan2(b, a))
    return deg + 360.0 if deg < 0 else deg


def _classify_harmony(hue_spread: float, avg_chroma: float, avg_lum: float) -> tuple[str, str, str]:
    if avg_chroma < 0.035:
        return (
            "Silver Gelatin Chiaroscuro",
            "Single-source hard key rim light + negative fill flags",
            "cinestill-800t",
        )
    if hue_spread > 135:
        return (
            "Split-Complementary Cinema Tension",
            "Dual opposite-gelled tungsten & cyan/emerald backlight shafts",
            "teal-orange" if avg_lum > 0.25 else "chaos-fracture",
        )
    if avg_chroma > 0.14:
        return (
            "Hyper-Saturated Spectral Neon",
            "Wet specular bounce + atmospheric volumetric haze + halation prism",
            "aerochrome" if hue_spread < 95 else "comic-halftone",
        )
    return (
        "Analogous Editorial Mood",
        "Feathered softbox key with warm ambient fill & micro-contrast lens",
        "natural",
    )


def critique_plate(title: str, palette: list[str], aesthetic: str = "") -> dict:
    clean_palette = [h for h in palette if h.strip()][:8] or ["#050507", "#E5B567"]
    oklabs = [hex_to_oklab(h) for h in clean_palette]

    luminances = [c[0] for c in oklabs]
    chromas = [math.hypot(c[1], c[2]) for c in oklabs]
    accent_hues = [_hue_deg(c[1], c[2]) for c, ch in zip(oklabs, chromas) if ch >= 0.03]

    avg_lum = sum(luminances) / len(luminances)
    contrast_span = max(luminances) - min(luminances)
    avg_chroma = sum(chromas) / len(chromas)
    peak_chroma = max(chromas)

    hue_spread = 0.0
    if len(accent_hues) >= 2:
        for i in range(len(accent_hues)):
            for j in range(i + 1, len(accent_hues)):
                diff = abs(accent_hues[i] - accent_hues[j])
                hue_spread = max(hue_spread, min(diff, 360.0 - diff))

    harmony, lighting_rig, recommended_lut = _classify_harmony(hue_spread, avg_chroma, avg_lum)
    key_profile = "Low-Key Obsidian" if avg_lum < 0.34 else "High-Key Alabaster" if avg_lum > 0.68 else "Balanced Mid-Key"

    story = (
        f"{title} anchors a {key_profile.lower()} frame with {round(contrast_span * 100)}% tonal latitude "
        f"and {harmony.lower()} balance. "
        + (f"Styled around {aesthetic}, its " if aesthetic else "Its ")
        + f"peak perceptual chroma ({peak_chroma:.3f} OKLab) naturally pulls the viewer's eye toward focal highlights."
    )

    return {
        "engine": "fastapi-rust-pyo3" if RUST_ACCEL else "fastapi-oklab-critic",
        "title": title,
        "harmony": harmony,
        "keyProfile": key_profile,
        "lightingRig": lighting_rig,
        "recommendedLut": recommended_lut,
        "metrics": {
            "avgLightness": round(avg_lum, 4),
            "contrastSpan": round(contrast_span, 4),
            "avgChroma": round(avg_chroma, 4),
            "peakChroma": round(peak_chroma, 4),
            "hueSpreadDeg": round(hue_spread, 1),
        },
        "editorialNote": story,
    }
