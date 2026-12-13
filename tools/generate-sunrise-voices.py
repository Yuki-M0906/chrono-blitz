"""Local Kokoro-82M dialogue for the last chapter. No network or edits to the legacy voice library."""
from pathlib import Path
import wave
import numpy as np
from kokoro_onnx import Kokoro
root = Path(__file__).resolve().parents[1]
model = root/'tools/english-voice-runtime/kokoro'
out = root/'assets/voices/sunrise'
lines = {
 'frail':('bm_george',.92,'Humans. How utterly fragile.'),
 'death':('bm_george',.95,'But I have conquered... even death!'),
 'experiment':('bm_george',1.03,'Let the final experiment begin!'),
 'wrath':('bm_george',1.16,'Trinity! Extinction!'),
 'heat':('bm_george',1.01,'Can you hear it? My immortal heart!'),
 'last':('bm_george',1.14,'Impossible! I was to live... FOREVER!'),
 'fall':('bm_george',1.04,'No! This cannot be!'),
 'rageL':('af_sarah',1.07,'I want to tear it all apart!'),
 'rageM':('bf_isabella',1.09,'You, and us! Everything!'),
 'rescueL':('af_sarah',.99,'Just paying you back. That’s all.'),
 'rescueM':('bf_isabella',1.10,'Go! Hurry! And don’t look back!'),
 'echoL':('af_sarah',1.04,'Heh, heh, heh!'),
 'echoM':('bf_isabella',1.13,'Ha ha ha!'),
 'kagura':('am_fenrir',1.01,'The nightmare is over. At last, daybreak.'),
 'volt':('am_puck',1.09,'I saved the world! How about the world’s best breakfast?'),
 'freya':('af_bella',1.0,'Even in an age of ice, spring will come.'),
 'titan':('bm_george',1.03,'As long as there is something to protect, these fists will never break.'),
 'ayame':('af_heart',1.01,'Fallen petals never return. That’s why I live for today.'),
 'celine':('bf_emma',1.03,'Curtain call. What a tasteless production.')
}
if __name__ == '__main__':
 out.mkdir(exist_ok=True)
 k=Kokoro(str(model/'kokoro-v1.0.onnx'),str(model/'voices-v1.0.bin'))
 for key,(v,speed,text) in lines.items():
    boss=key in ('frail','death','experiment','wrath','heat','last','fall')
    voice=k.get_voice_style('am_michael')*.6+k.get_voice_style(v)*.4 if boss else v
    x,rate=k.create(text,voice=voice,speed=speed*(1.09 if boss else 1),lang='en-gb' if v.startswith('b') else 'en-us')
    a=np.flatnonzero(abs(x)>0.005)
    x=x[max(0,a[0]-900):a[-1]+2200].astype(float)
    x/=max(.05,max(abs(x)))
    x=np.tanh(x*1.6)
    if boss:
        x=np.interp(np.arange(0,len(x)-1,.87),np.arange(len(x)),x)
        t=np.arange(len(x))/rate
        x=x*(.86+.14*np.cos(t*2*np.pi*43))+.22*np.roll(x,660)+.12*np.roll(x,1260)
    if key.startswith('echo'):
        x=np.pad(x,(0,12000))
        x=x+.37*np.roll(x,4900)+.19*np.roll(x,9800)
    x=x/max(abs(x))*(.36 if key.startswith('echo') else .86)
    x[:120]*=np.linspace(0,1,120)
    x[-650:]*=np.linspace(1,0,650)
    with wave.open(str(out/('sun-'+key+'.wav')),'wb') as w:
        w.setparams((1,2,rate,0,'NONE','NONE'))
        w.writeframes((x*32767).astype('<i2').tobytes())
    print(key,round(len(x)*60/rate))
