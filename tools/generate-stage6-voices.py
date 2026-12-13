"""Synthesize Stage 6 Final Boss (Warden Malakov) voice lines via local Kokoro-82M.

Generates 4 sinister, authoritarian prison-warden villain clips with low-register
gravitas, commanding PA-hall resonance, and studio mastering:
  - warden-intro.wav   : "Welcome to Blackgate! No one leaves this prison alive!"
  - warden-gatling.wav : "Eat lead! Mow them down!"
  - warden-robots.wav  : "Deploy the automatons! Crush the intruder!"
  - warden-defeat.wav  : "Impossible! My empire... my fortress!"
"""
from pathlib import Path
import argparse
import wave
import math
import numpy as np
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
KOKORO_DIR = ROOT / "tools" / "english-voice-runtime" / "kokoro"
RATE = 24000

LINES = {
    "intro": ("Welcome to Blackgate. No one leaves this prison alive.", 0.96, 0.975),
    "gatling": ("Eat lead! Mow them down!", 1.02, 0.985),
    "robots": ("Deploy the automatons! Crush the intruder!", 0.98, 0.98),
    "defeat": ("Impossible... My empire... my fortress!", 0.92, 0.97),
}


def trim_silence(x: np.ndarray, thresh: float = 0.012, pad: int = 420) -> np.ndarray:
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    return x[max(0, int(idx[0]) - pad):min(len(x), int(idx[-1]) + pad)]


def resample_pitch(x: np.ndarray, ratio: float) -> np.ndarray:
    n = len(x)
    out_len = max(1, int(round(n / ratio)))
    idx = np.linspace(0, n - 1, out_len)
    i0 = np.floor(idx).astype(np.int64)
    i1 = np.minimum(i0 + 1, n - 1)
    frac = idx - i0
    return x[i0] * (1.0 - frac) + x[i1] * frac


def biquad_peak(x: np.ndarray, freq: float, q: float, gain_db: float) -> np.ndarray:
    a = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * freq / RATE
    alpha = math.sin(w0) / (2.0 * q)
    cosw = math.cos(w0)
    b0 = 1.0 + alpha * a; b1 = -2.0 * cosw; b2 = 1.0 - alpha * a
    a0 = 1.0 + alpha / a; a1 = -2.0 * cosw; a2 = 1.0 - alpha / a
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


def hall_echo(x: np.ndarray, taps: list[tuple[float, float]]) -> np.ndarray:
    max_d = int(max(d for d, _ in taps) * RATE) + int(0.16 * RATE)
    y = np.zeros(len(x) + max_d, dtype=np.float64)
    y[:len(x)] = x
    for delay_s, gain in taps:
        d = int(delay_s * RATE)
        lp = 0.0
        tap = np.zeros_like(x)
        for i in range(len(x)):
            lp += 0.28 * (x[i] - lp)
            tap[i] = lp * gain
        y[d:d + len(x)] += tap
    return y


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "assets" / "voices"))
    args = ap.parse_args()
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    kokoro = Kokoro(str(KOKORO_DIR / "kokoro-v1.0.onnx"), str(KOKORO_DIR / "voices-v1.0.bin"))
    style = kokoro.get_voice_style("bm_george") * 0.68 + kokoro.get_voice_style("am_michael") * 0.32

    for event, (text, speed, pitch) in LINES.items():
        raw, rate = kokoro.create(text, voice=style, speed=speed / pitch, lang="en-gb")
        assert rate == RATE
        sig = trim_silence(np.asarray(raw, dtype=np.float64))
        sig = resample_pitch(sig, pitch)
        # v3.51.0 Natural commanding baritone warmth + smooth vocal articulation (zero megaphone distortion)
        sig = biquad_peak(sig, 148.0, 0.85, 2.2)
        sig = biquad_peak(sig, 2550.0, 0.85, 1.4)
        sig = biquad_peak(sig, 4200.0, 1.15, -1.3)
        peak0 = max(1e-6, float(np.max(np.abs(sig))))
        sig = np.tanh((sig / peak0) * 1.08) / math.tanh(1.08)
        sig = hall_echo(sig, [(0.036, 0.08), (0.082, 0.04)])
        sig = trim_silence(sig, 0.004, int(0.045 * RATE))

        peak = max(1e-6, float(np.max(np.abs(sig))))
        pcm = np.clip(np.round((sig / peak) * 27600.0), -32767, 32767).astype(np.int16)
        dest = out_dir / f"warden-{event}.wav"
        with wave.open(str(dest), "wb") as wf:
            wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(RATE)
            wf.writeframes(pcm.tobytes())
        print(f"warden-{event}.wav: {len(pcm)/RATE:.3f}s, peak={int(np.max(np.abs(pcm)))}")


if __name__ == "__main__":
    main()
