"""KO screams of the ordinary enemies of NEON UPRISING (7 clips, no spoken lines), synthesized with VOICEVOX Core.

  assets/voices/mook_m-ko0.wav  ぎゃああああっ！  VOICEVOX:玄野武宏    style 40 (ツンギレ)   10.vvm
  assets/voices/mook_m-ko1.wav  ぐわあああっ！    VOICEVOX:麒ヶ島宗麟  style 53 (ノーマル)   12.vvm
  assets/voices/mook_m-ko2.wav  うっ！            VOICEVOX:白上虎太郎  style 34 (おこ)        9.vvm
  assets/voices/mook_m-ko3.wav  ぐっ！            VOICEVOX:玄野武宏    style 40 (ツンギレ)   10.vvm
  assets/voices/mook_f-ko0.wav  きゃああああっ！  VOICEVOX:四国めたん  style 6  (ツンツン)    0.vvm
  assets/voices/mook_f-ko1.wav  きゃあっ！        VOICEVOX:中国うさぎ  style 62 (おどろき)    3.vvm
  assets/voices/mook_f-ko2.wav  あっ！            VOICEVOX:九州そら    style 18 (ツンツン)    2.vvm

Environment of the clips in the repository (generated 2026-11-20): voicevox_core 0.17.1 (Python, CPU, 4 threads),
VOICEVOX ONNX Runtime 1.17.3, Open JTalk dictionary 1.11, voice models 0.17.0, Python 3.12.10; 24 kHz 16-bit mono.
After synthesis: silence trim, a short two-tap echo on the four long screams, soft clip + level, fades (master_scream).
No equaliser, no external pitch shift, no other material.

Terms and credits: assets/voices/CREDITS.md. Credit "VOICEVOX:<speaker>" is required for every speaker.

Run (overwrites the seven files):  tools/voicevox-runtime/venv/Scripts/python.exe tools/generate-mook-screams.py
This is the script that produced the clips (v3.28.0); it was kept outside the repository until v3.32.0. Only the
project path and this header were changed.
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

def master_scream(samples, is_long=True):
    x = [s / 32768.0 for s in samples]
    # Trim leading/trailing silence
    peak = max(map(abs, x), default=1e-6)
    thr = peak * 0.02
    s0 = max(0, next((i for i, v in enumerate(x) if abs(v) > thr), 0) - 240)
    s1 = min(len(x), next((i for i in range(len(x) - 1, -1, -1) if abs(v := x[i]) > thr), len(x) - 1) + 720)
    x = x[s0:s1]
    # Subtle arcade echo/room tail for long screams ("ぎゃあー！", "きゃあー！")
    if is_long:
        pad = int(RATE * 0.16)
        y = x + [0.0] * pad
        d1, d2 = int(RATE * 0.038), int(RATE * 0.082)
        for i in range(len(y)):
            if i >= d1:
                y[i] += y[i - d1] * 0.17
            if i >= d2:
                y[i] += y[i - d2] * 0.09
        x = y
    # Gentle soft-clip + normalize to -1.5 dBFS (0.84)
    pk = max(map(abs, x), default=1e-6)
    gain = 0.84 / pk
    out = []
    n = len(x)
    fade_out = min(480, n // 5)
    for i, v in enumerate(x):
        s = math.tanh(v * gain * 1.12) / math.tanh(1.12) * 0.88
        if i < 96:
            s *= i / 96.0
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
    # Load models: 0 (四国めたん), 2 (九州そら), 3 (中国うさぎ), 4/10 (玄野武宏), 9 (白上虎太郎), 12 (麒ヶ島宗麟)
    for num in [0, 2, 3, 4, 9, 10, 12]:
        vvm = CORE / f'models/vvms/{num}.vvm'
        if vvm.is_file():
            with VoiceModelFile.open(str(vvm)) as m:
                synth.load_voice_model(m)

    # Pure Japanese death screams ONLY — zero spoken words or sentences!
    specs = [
        # Male regular enemies (AquesTalk kana with explicit accent ')
        ('mook_m-ko0.wav', 40, "ギャ'アアアアッ", 0.92,  0.04, 1.35, True,  True),   # ぎゃあーっ！ (玄野武宏 怒り/叫び)
        ('mook_m-ko1.wav', 53, "グワ'アアアッ",   0.90, -0.05, 1.35, True,  True),   # ぐわぁーっ！ (麒ヶ島宗麟 低音絶叫)
        ('mook_m-ko2.wav', 34, "ウ'ッ",           1.12, -0.02, 1.25, False, False),  # うっ！       (白上虎太郎 短く鋭い)
        ('mook_m-ko3.wav', 40, "グ'ッ",           1.14, -0.04, 1.25, False, False),  # ぐっ！       (玄野武宏 短く重い)
        # Female regular enemies
        ('mook_f-ko0.wav',  6, "キャ'アアアアッ", 0.94,  0.06, 1.40, True,  True),   # きゃあーっ！ (四国めたん ツン/叫び)
        ('mook_f-ko1.wav', 62, "キャ'アッ",       1.04,  0.05, 1.35, True,  False),  # きゃあっ！   (中国うさぎ 鋭い悲鳴)
        ('mook_f-ko2.wav', 18, "ア'ッ",           1.14,  0.04, 1.25, False, False),  # あっ！       (九州そら 短く鋭い)
    ]

    report = []
    for fname, style_id, kana, speed, pitch, inton, is_long, descend in specs:
        q = synth.create_audio_query_from_kana(kana, style_id)
        q.speed_scale = speed
        q.pitch_scale = pitch
        q.intonation_scale = inton
        q.volume_scale = 1.08
        q.pre_phoneme_length = 0.02
        q.post_phoneme_length = 0.04
        # Sculpt dramatic scream pitch contour (sharp high peak then agonized drop!)
        moras = [m for ap in q.accent_phrases for m in ap.moras if m.vowel != 'cl' and m.pitch > 0]
        if is_long and len(moras) >= 3:
            base = max(m.pitch for m in moras)
            for i, m in enumerate(moras):
                u = i / max(1, len(moras) - 1)
                if i == 0:
                    m.pitch = base + 0.16
                    m.vowel_length = max(m.vowel_length, 0.10)
                elif i == 1:
                    m.pitch = base + 0.22
                    m.vowel_length = max(m.vowel_length, 0.14)
                else:
                    m.pitch = base + 0.18 - (0.42 if descend else 0.22) * u
                    m.vowel_length = max(m.vowel_length, 0.13)
        elif len(moras) >= 1:
            moras[0].pitch += 0.12
            moras[0].vowel_length = min(0.11, max(0.065, moras[0].vowel_length))

        wav_bytes = synth.synthesis(q, style_id)
        pcm = master_scream(read_pcm(wav_bytes), is_long=is_long)
        out_path = VOICES / fname
        save_pcm(out_path, pcm)
        dur = len(pcm) / RATE
        report.append({'file': fname, 'kana': kana, 'duration_s': round(dur, 3), 'bytes': out_path.stat().st_size})
        print(f"Generated {fname}: {kana} ({dur:.3f}s)")

    print(json.dumps(report, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()
