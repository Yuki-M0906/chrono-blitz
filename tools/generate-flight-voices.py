"""Render just the CB-707 dialogue. Run with tools/english-voice-runtime/Scripts/python.exe."""
import json
from pathlib import Path
import runpy
import wave
import numpy as np
from kokoro_onnx import Kokoro

def main():
    # Reuse the local mastering filters and sample rate of the prison crew.
    helpers = runpy.run_path(str(Path(__file__).with_name('generate-stage6-voices.py')))
    model, rate = helpers['KOKORO_DIR'], helpers['RATE']
    ko = Kokoro(str(model / 'kokoro-v1.0.onnx'), str(model / 'voices-v1.0.bin'))
    dest = helpers['ROOT'] / 'assets' / 'voices'
    cast = json.loads((dest / 'manifest.json').read_text(encoding='utf-8-sig'))['profiles']
    for actor in ('ca_luka', 'ca_misha', 'drake', 'aster'):
        pilot, radio = actor == 'drake', actor == 'aster'
        voice = (.63 * ko.get_voice_style('am_fenrir') + .37 * ko.get_voice_style('bm_george')
                 if pilot else cast[actor]['neuralVoice'])
        for cue, text in cast[actor]['lines'].items():
            lines = text.replace('! ', '!|').replace('. ', '.|').split('|')
            samples = []
            lang = 'en-gb' if actor == 'ca_misha' else 'en-us'
            for n, line in enumerate(lines):
                # v3.51.0 Natural human formant integrity (no artificial 0.89x slow-tape pitch stretch)
                pitch = (0.975 if n == 0 else 0.99) if pilot else (1.005 if n == 0 else 0.995)
                speed = (1.06 if cue in ['charge', 'hurt', 'turn', 'phase'] else 0.99 + 0.04 * n)
                if cue == 'defeat':
                    pitch, speed = [0.985, 0.97, 0.995][min(n, 2)], [0.94, 0.91, 0.98][min(n, 2)]
                if radio:
                    pitch, speed = 1.0, 1.02
                audio, sr = ko.create(line, voice=voice, speed=speed / pitch, lang=lang)
                assert sr == rate
                signal = helpers['trim_silence'](np.array(audio, dtype=np.float64), pad=260)
                if n:
                    samples.append(np.zeros(int(0.075 * rate)))
                samples.append(helpers['resample_pitch'](signal, pitch))
            signal = np.concatenate(samples)
            # Smooth natural vocal mastering (gentle condenser PA curve for terminal/ATC, warm natural EQ for crew)
            signal = helpers['biquad_peak'](signal, 165, 0.82, -2.5 if radio else (1.8 if pilot else 1.1))
            signal = helpers['biquad_peak'](signal, 2500, 0.85, 2.2 if radio else 1.3)
            signal = helpers['biquad_peak'](signal, 4250, 1.15, -1.2)
            pk0 = max(1e-6, float(np.max(np.abs(signal))))
            drive = 1.07
            signal = np.tanh((signal / pk0) * drive) / np.tanh(drive)
            taps = [(0.032, 0.05)] if not radio else [(0.048, 0.11), (0.105, 0.06)]
            signal = helpers['hall_echo'](signal, taps)
            pcm = np.rint(signal / max(1e-6, float(np.max(np.abs(signal)))) * (24800 if radio else 27600)).astype('<i2')
            filename = dest / (actor + '-' + cue + '.wav')
            with wave.open(str(filename), 'wb') as output:
                output.setnchannels(1)
                output.setsampwidth(2)
                output.setframerate(rate)
                output.writeframes(pcm.tobytes())
            print(filename.name, round(len(pcm)/rate, 3), flush=True)

if __name__ == '__main__':
    main()
