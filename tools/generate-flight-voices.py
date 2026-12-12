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
            for n, line in enumerate(lines):
                pitch = (.89 if n == 0 else .94) if pilot else (1.02 if n == 0 else .989)
                speed = (1.15 if cue in ['charge','hurt','turn','phase'] else .97 + .10*n)
                if cue == 'defeat':
                    pitch, speed = [.95, .89, 1.02][n], [.86, .79, 1.12][n]
                if radio:
                    pitch, speed = 1, 1.1
                audio, sr = ko.create(line, voice=voice, speed=speed/pitch, lang='en-us')
                assert sr == rate
                signal = helpers['trim_silence'](np.array(audio, dtype=np.float64), pad=280)
                if n:
                    samples.append(np.zeros(int(.123 * rate)))
                samples.append(helpers['resample_pitch'](signal, pitch))
            signal = np.concatenate(samples)
            signal = helpers['biquad_peak'](signal, 204, .86, -7 if radio else 2.7 if pilot else 1.3)
            signal = helpers['biquad_peak'](signal, 2370, 1.15, 5 if radio else 2.25)
            signal = np.tanh(signal / max(np.abs(signal)) * 1.43)
            taps = [(.041, .19), (.094, .12)] if not radio else [(.067, .24), (.151, .18), (.222, .10)]
            signal = helpers['hall_echo'](signal, taps)
            pcm = np.rint(signal / max(abs(signal)) * (24300 if radio else 28300)).astype('<i2')
            filename = dest / (actor + '-' + cue + '.wav')
            with wave.open(str(filename), 'wb') as output:
                output.setnchannels(1)
                output.setsampwidth(2)
                output.setframerate(rate)
                output.writeframes(pcm.tobytes())
            print(filename.name, round(len(pcm)/rate, 3), flush=True)

if __name__ == '__main__':
    main()
