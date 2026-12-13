"""Synthesize the Breaker Yard car owner's caricatured 'OH MY GOD!!!!!!' panic scream.

Uses local Kokoro-82M (Apache-2.0) via tools/english-voice-runtime, then applies
an exaggerated arcade double-take cadence, soaring cartoon panic pitch bend,
trembling despair vibrato, shout presence EQ, and cavernous garage bay echo.
Output: assets/voices/yard_owner-ohmygod.wav (24 kHz 16-bit mono PCM).
"""
from pathlib import Path
import wave
import math
import numpy as np
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
KOKORO_DIR = ROOT / "tools" / "english-voice-runtime" / "kokoro"
OUT_WAV = ROOT / "assets" / "voices" / "yard_owner-ohmygod.wav"
RATE = 24000


def trim_silence(x: np.ndarray, thresh: float = 0.014, pad: int = 360) -> np.ndarray:
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    lo = max(0, int(idx[0]) - pad)
    hi = min(len(x), int(idx[-1]) + pad)
    return x[lo:hi]


def pitch_contour_warp(x: np.ndarray, contour_fn) -> np.ndarray:
    """Time-varying resampling along an instantaneous speed/pitch multiplier curve."""
    n = len(x)
    pos = 0.0
    out = []
    while pos < n - 2:
        u = pos / max(1.0, n - 1.0)
        mult = max(0.62, min(1.85, float(contour_fn(u))))
        i0 = int(pos)
        frac = pos - i0
        out.append(x[i0] * (1.0 - frac) + x[i0 + 1] * frac)
        pos += mult
    return np.asarray(out, dtype=np.float64)


def biquad_peak(x: np.ndarray, freq: float, q: float, gain_db: float) -> np.ndarray:
    a = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * freq / RATE
    alpha = math.sin(w0) / (2.0 * q)
    cosw = math.cos(w0)
    b0 = 1.0 + alpha * a
    b1 = -2.0 * cosw
    b2 = 1.0 - alpha * a
    a0 = 1.0 + alpha / a
    a1 = -2.0 * cosw
    a2 = 1.0 - alpha / a
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i in range(len(x)):
        x0 = x[i]
        y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        y[i] = y0
        x2, x1 = x1, x0
        y2, y1 = y1, y0
    return y


def garage_echo(x: np.ndarray, taps: list[tuple[float, float]]) -> np.ndarray:
    max_delay = int(max(d for d, _ in taps) * RATE) + int(0.18 * RATE)
    y = np.zeros(len(x) + max_delay, dtype=np.float64)
    y[:len(x)] = x
    for delay_s, gain in taps:
        d = int(delay_s * RATE)
        # Warm darkened warehouse reflection (1-pole lowpass on tap)
        tap = np.zeros_like(x)
        lp = 0.0
        for i in range(len(x)):
            lp += 0.34 * (x[i] - lp)
            tap[i] = lp * gain
        y[d:d + len(x)] += tap
    return y


def main():
    kokoro = Kokoro(str(KOKORO_DIR / "kokoro-v1.0.onnx"), str(KOKORO_DIR / "voices-v1.0.bin"))
    style = kokoro.get_voice_style("am_puck") * 0.72 + kokoro.get_voice_style("am_adam") * 0.28

    # v3.51.0 Natural, genuinely stunned human delivery ("Oh... my God!") with organic formants
    # (eliminates 1.36x chipmunk pitch warp, 11.5Hz synthetic sine vibrato, and 1.75x tanh distortion).
    raw_a, r1 = kokoro.create("Oh...", voice=style, speed=0.96, lang="en-us")
    raw_b, r2 = kokoro.create("my God!", voice=style, speed=0.88, lang="en-us")
    assert r1 == RATE and r2 == RATE

    part_a = trim_silence(np.asarray(raw_a, dtype=np.float64), 0.015, 240)
    part_b = trim_silence(np.asarray(raw_b, dtype=np.float64), 0.014, 340)

    # Subtle natural emotional inflection (+2.5% stunned rise on "Oh", natural falloff on "my God!")
    part_a = pitch_contour_warp(part_a, lambda u: 1.01 + 0.025 * u)
    part_b = pitch_contour_warp(part_b, lambda u: 1.03 - 0.045 * (u ** 1.25))

    def edge_fade(sig: np.ndarray, ms: float = 10.0) -> np.ndarray:
        k = min(len(sig) // 4, int(RATE * ms / 1000.0))
        if k > 1:
            ramp = np.linspace(0.0, 1.0, k)
            sig = sig.copy()
            sig[:k] *= ramp
            sig[-k:] *= ramp[::-1]
        return sig

    part_a = edge_fade(part_a) * 0.92
    part_b = edge_fade(part_b) * 1.06
    gap = np.zeros(int(0.065 * RATE), dtype=np.float64)
    phrase = np.concatenate([part_a, gap, part_b])

    # Warm natural human chest & smooth vocal clarity (zero harsh clipping)
    phrase = biquad_peak(phrase, 175.0, 0.85, 1.6)
    phrase = biquad_peak(phrase, 2550.0, 0.85, 1.5)
    phrase = biquad_peak(phrase, 4200.0, 1.15, -1.2)
    peak0 = max(1e-6, float(np.max(np.abs(phrase))))
    phrase = np.tanh((phrase / peak0) * 1.08) / math.tanh(1.08)

    # Subtle natural salvage-bay room reflection (stays cleanly inside 1.0..2.2s)
    wet = garage_echo(phrase, [(0.042, 0.10), (0.095, 0.05)])
    wet = trim_silence(wet, 0.004, int(0.05 * RATE))

    # Ensure strictly within [1.05s, 2.05s] required by verify-breaker-yard-v3400.mjs
    if len(wet) < int(1.08 * RATE):
        wet = np.concatenate([wet, np.zeros(int(1.08 * RATE) - len(wet), dtype=np.float64)])
    elif len(wet) > int(2.05 * RATE):
        wet = wet[:int(2.05 * RATE)]

    peak = max(1e-6, float(np.max(np.abs(wet))))
    pcm = np.clip(np.round((wet / peak) * 27600.0), -32767, 32767).astype(np.int16)

    OUT_WAV.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT_WAV), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(RATE)
        wf.writeframes(pcm.tobytes())

    dur = len(pcm) / RATE
    rms = float(np.sqrt(np.mean((pcm.astype(np.float64)) ** 2)))
    print(f"Wrote {OUT_WAV}: {dur:.3f}s, peak={int(np.max(np.abs(pcm)))}, rms={rms:.1f}")


if __name__ == "__main__":
    main()
