"""Caricatured, exaggerated arcade KO screams of the ordinary enemies of NEON UPRISING (7 clips, pure screams, zero spoken words),
synthesized with VOICEVOX Core + theatrical pitch-bend/vibrato caricaturization & arcade slapback mastering (v3.39.0).

  assets/voices/mook_m-ko0.wav  ぎゃああああああっ！  VOICEVOX:玄野武宏    style 40 (ツンギレ)   10.vvm
  assets/voices/mook_m-ko1.wav  ぐわあああああっ！    VOICEVOX:麒ヶ島宗麟  style 53 (ノーマル)   12.vvm
  assets/voices/mook_m-ko2.wav  うぎゃあああっ！      VOICEVOX:白上虎太郎  style 34 (おこ)        9.vvm
  assets/voices/mook_m-ko3.wav  ぐはあああっ！        VOICEVOX:玄野武宏    style 40 (ツンギレ)   10.vvm
  assets/voices/mook_f-ko0.wav  きゃああああああっ！  VOICEVOX:四国めたん  style 6  (ツンツン)    0.vvm
  assets/voices/mook_f-ko1.wav  ひゃああああっ！      VOICEVOX:中国うさぎ  style 62 (おどろき)    3.vvm
  assets/voices/mook_f-ko2.wav  きゃあああっ！        VOICEVOX:九州そら    style 18 (ツンツン)    2.vvm

Terms and credits: assets/voices/CREDITS.md. Credit "VOICEVOX:<speaker>" is required for every speaker.

Run (overwrites the seven files):  tools/voicevox-runtime/venv/Scripts/python.exe tools/generate-mook-screams.py
"""
from pathlib import Path
import array, io, json, math, sys, wave

ROOT = Path(__file__).resolve().parents[1]
CORE = ROOT / 'tools/voicevox-runtime/core'
VOICES = ROOT / 'assets/voices'
RATE = 24000


def read_pcm(data):
    with wave.open(io.BytesIO(data), 'rb') as f:
        assert (f.getnchannels(), f.getsampwidth(), f.getframerate()) == (1, 2, RATE)
        samples = array.array('h', f.readframes(f.getnframes()))
    if sys.byteorder != 'little':
        samples.byteswap()
    return samples


def save_pcm(path, samples):
    encoded = array.array('h', samples)
    if sys.byteorder != 'little':
        encoded.byteswap()
    with wave.open(str(path), 'wb') as f:
        f.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        f.writeframes(encoded.tobytes())


def biquad(samples, b0, b1, b2, a1, a2):
    out = [0.0] * len(samples)
    x1 = x2 = y1 = y2 = 0.0
    for i, x in enumerate(samples):
        y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1 = x1, x
        y2, y1 = y1, y
        out[i] = y
    return out


def highpass(samples, freq, q=0.707):
    w0 = 2.0 * math.pi * freq / RATE
    alpha = math.sin(w0) / (2.0 * q)
    cosw = math.cos(w0)
    b0, b1, b2 = (1.0 + cosw) * 0.5, -(1.0 + cosw), (1.0 + cosw) * 0.5
    a0, a1, a2 = 1.0 + alpha, -2.0 * cosw, 1.0 - alpha
    return biquad(samples, b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0)


def peaking_eq(samples, freq, q, gain_db):
    A = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * freq / RATE
    alpha = math.sin(w0) / (2.0 * q)
    cosw = math.cos(w0)
    b0, b1, b2 = 1.0 + alpha * A, -2.0 * cosw, 1.0 - alpha * A
    a0, a1, a2 = 1.0 + alpha / A, -2.0 * cosw, 1.0 - alpha / A
    return biquad(samples, b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0)


def caricature_bend(x, start_ratio, end_ratio, vib_hz, vib_depth):
    """Time-varying resampling that exaggerates arcade flying-KO Doppler pitch swoop & comic vibrato."""
    n = len(x)
    if n < 120:
        return x
    out = []
    pos = 0.0
    i = 0
    while pos < n - 2:
        u = pos / max(1.0, n - 1.0)
        # Sharp initial impact shock spike (u < 0.22), then dramatic comic swoop drop into the distance
        if u < 0.22:
            k = u / 0.22
            ratio = start_ratio * (0.94 + 0.14 * math.sin(k * math.pi * 0.5))
        else:
            k = (u - 0.22) / 0.78
            ratio = start_ratio * 1.08 * (1.0 - k) + end_ratio * k
        # Theatrical vibrato wobble building after the initial attack
        vib = 1.0 + vib_depth * min(1.0, u * 3.5) * math.sin(2.0 * math.pi * vib_hz * (i / RATE))
        step = max(0.68, min(1.42, ratio * vib))
        idx = int(pos)
        frac = pos - idx
        s = x[idx] * (1.0 - frac) + x[idx + 1] * frac
        out.append(s)
        pos += step
        i += 1
        if i > RATE * 1.45:
            break
    return out


def master_scream(samples, bend_cfg, echo_mix=0.28):
    x = [s / 32768.0 for s in samples]
    # Trim leading/trailing silence tightly
    peak = max(map(abs, x), default=1e-6)
    thr = peak * 0.022
    s0 = max(0, next((i for i, v in enumerate(x) if abs(v) > thr), 0) - 180)
    s1 = min(len(x), next((i for i in range(len(x) - 1, -1, -1) if abs(v := x[i]) > thr), len(x) - 1) + 480)
    x = x[s0:s1]

    # 1. Exaggerated arcade comic pitch-bend + vibrato swoop (flying off-screen feel!)
    x = caricature_bend(x, *bend_cfg)

    # 2. Punchy arcade voice presence & warm street grit so screams cut right through heavy hits!
    x = highpass(x, 115.0, 0.707)
    x = peaking_eq(x, 2750.0, 0.95, 3.6)
    x = peaking_eq(x, 520.0, 0.85, 1.6)

    # 3. 3-tap retro arcade street/hall slapback echo (caricatured fading howl!)
    pad = int(RATE * 0.24)
    y = x + [0.0] * pad
    taps = [(int(RATE * 0.044), 0.26 * echo_mix / 0.28),
            (int(RATE * 0.098), 0.16 * echo_mix / 0.28),
            (int(RATE * 0.162), 0.09 * echo_mix / 0.28)]
    for d, g in taps:
        lp = 0.0
        for i in range(d, len(y)):
            lp = 0.65 * lp + 0.35 * y[i - d]
            y[i] += lp * g
    x = y

    # 4. Warm overdrive saturation + studio normalize to -1.0 dBFS (0.89)
    pk = max(map(abs, x), default=1e-6)
    gain = 0.89 / pk
    out = []
    n = len(x)
    fade_out = min(720, n // 4)
    for i, v in enumerate(x):
        s = math.tanh(v * gain * 1.38) / math.tanh(1.38) * 0.89
        if i < 72:
            s *= i / 72.0
        if i > n - fade_out:
            s *= (n - i) / float(fade_out)
        out.append(max(-32767, min(32767, int(round(s * 32767)))))
    return out


def main():
    from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
    runtime = next((CORE / 'onnxruntime').rglob('voicevox_onnxruntime.dll'))
    synth = Synthesizer(
        Onnxruntime.load_once(filename=str(runtime)),
        OpenJtalk(str(CORE / 'dict/open_jtalk_dic_utf_8-1.11')),
        acceleration_mode='CPU',
        cpu_num_threads=4
    )
    for num in [0, 2, 3, 4, 9, 10, 12]:
        vvm = CORE / f'models/vvms/{num}.vvm'
        if vvm.is_file():
            with VoiceModelFile.open(str(vvm)) as m:
                synth.load_voice_model(m)

    # Pure caricatured Japanese arcade KO screams ONLY — ZERO spoken words!
    # (fname, style_id, kana, speed, pitch, inton, arc_mode, bend_cfg(start_r, end_r, vib_hz, vib_depth), echo_mix)
    specs = [
        # Male regular enemies — over-the-top caricatured retro-arcade death screams!
        ('mook_m-ko0.wav', 40, "ギャ'アアアアアッ", 0.90,  0.08, 1.55, 'soar_drop',  (1.12, 0.82, 8.2, 0.032), 0.32),
        ('mook_m-ko1.wav', 53, "グワ'アアアアッ",   0.86, -0.06, 1.55, 'boom_drop',  (1.04, 0.76, 6.8, 0.030), 0.34),
        ('mook_m-ko2.wav', 34, "ウギャ'アアッ",     1.04,  0.06, 1.60, 'comic_yelp', (1.16, 0.88, 9.4, 0.036), 0.28),
        ('mook_m-ko3.wav', 40, "グハ'アアアッ",     0.96, -0.04, 1.55, 'gut_plunge', (1.06, 0.78, 7.6, 0.034), 0.30),
        # Female regular enemies — operatic caricatured arcade shrieks!
        ('mook_f-ko0.wav',  6, "キャ'アアアアアッ", 0.92,  0.10, 1.60, 'soar_drop',  (1.14, 0.86, 8.8, 0.030), 0.32),
        ('mook_f-ko1.wav', 62, "ヒャ'アアアッ",     1.02,  0.09, 1.60, 'comic_yelp', (1.16, 0.90, 9.2, 0.034), 0.30),
        ('mook_f-ko2.wav', 18, "キャ'アアッ",       1.04,  0.07, 1.55, 'soar_drop',  (1.12, 0.88, 8.4, 0.028), 0.28),
    ]

    report = []
    for fname, style_id, kana, speed, pitch, inton, arc_mode, bend_cfg, echo_mix in specs:
        q = synth.create_audio_query_from_kana(kana, style_id)
        q.speed_scale = speed
        q.pitch_scale = pitch
        q.intonation_scale = inton
        q.volume_scale = 1.12
        q.pre_phoneme_length = 0.015
        q.post_phoneme_length = 0.03
        # Sculpt WILD caricatured arcade scream pitch contours!
        moras = [m for ap in q.accent_phrases for m in ap.moras if m.vowel != 'cl' and m.pitch > 0]
        if len(moras) >= 3:
            base = max(m.pitch for m in moras)
            for i, m in enumerate(moras):
                u = i / max(1, len(moras) - 1)
                if arc_mode == 'soar_drop':
                    # Skyrocket on attack, hold scream crest, plunge dramatically!
                    if i == 0:
                        m.pitch = base + 0.30
                        m.vowel_length = max(m.vowel_length, 0.10)
                    elif i == 1:
                        m.pitch = base + 0.44
                        m.vowel_length = max(m.vowel_length, 0.14)
                    else:
                        m.pitch = base + 0.38 - 0.78 * (u ** 1.15)
                        m.vowel_length = max(m.vowel_length, 0.13)
                elif arc_mode == 'boom_drop':
                    # Heavy cavernous roar surging then plummeting low
                    if i == 0:
                        m.pitch = base + 0.18
                        m.vowel_length = max(m.vowel_length, 0.12)
                    elif i == 1:
                        m.pitch = base + 0.32
                        m.vowel_length = max(m.vowel_length, 0.15)
                    else:
                        m.pitch = base + 0.24 - 0.72 * u
                        m.vowel_length = max(m.vowel_length, 0.14)
                elif arc_mode == 'comic_yelp':
                    # Explosive cartoon yelp: jumps high, wobbles, swoops!
                    m.pitch = base + 0.38 * math.sin(u * math.pi * 0.85) + 0.18 * (1.0 - u) - 0.32 * u
                    m.vowel_length = max(m.vowel_length, 0.11)
                else:  # gut_plunge
                    # Comical gut-hit crack then deep collapse!
                    m.pitch = base + (0.34 if i == 1 else 0.16) - 0.68 * (u ** 1.25)
                    m.vowel_length = max(m.vowel_length, 0.12)

        wav_bytes = synth.synthesis(q, style_id)
        pcm = master_scream(read_pcm(wav_bytes), bend_cfg=bend_cfg, echo_mix=echo_mix)
        out_path = VOICES / fname
        save_pcm(out_path, pcm)
        dur = len(pcm) / RATE
        pk = max(map(abs, pcm))
        rms = math.sqrt(sum(v * v for v in pcm) / len(pcm))
        report.append({'file': fname, 'kana': kana, 'duration_s': round(dur, 3), 'peak': pk, 'rms': round(rms, 1), 'bytes': out_path.stat().st_size})
        print(f"Generated {fname}: {kana} ({dur:.3f}s, peak={pk}, rms={rms:.0f})")

    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
