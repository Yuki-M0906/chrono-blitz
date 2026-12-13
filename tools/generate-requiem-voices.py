"""Local Kokoro-82M dialogue for the First Light epilogue. No network or edits to the legacy voice library."""
from pathlib import Path
import wave
import numpy as np
from kokoro_onnx import Kokoro
root = Path(__file__).resolve().parents[1]
model = root/'tools/english-voice-runtime/kokoro'
out = root/'assets/voices/requiem'
lines = {
 'corpse':('bm_george',1.08,'Did you think one death could stop me?'),
 'feed':('bm_george',1.20,'Give me your life!'),
 'husk':('bm_george',.96,'No! Not again!'),
 'mFound':('bf_isabella',.98,'Luka? It’s me. Can you hear me?'),
 'lWall':('af_sarah',.98,'Back in Blackgate, the wall was too thick for words.'),
 'mCode':('bf_isabella',1.00,'Two knocks meant, I’m still here.'),
 'lWake':('af_sarah',.96,'Misha... You never stopped answering.'),
 'lFear':('af_sarah',1.01,'I could see what my hands were doing. I couldn’t stop them.'),
 'mHand':('bf_isabella',1.00,'They’re your hands again. Help me lift that door.'),
 'lGate':('af_sarah',1.03,'It’ll take both of us. We’ll be trapped on this side.'),
 'mChoice':('bf_isabella',1.08,'That fighter set us free. Now it’s our turn.'),
 'mHatch':('bf_isabella',1.11,'Luka, the service hatch! Take my hand!'),
 'mWait':('bf_isabella',.92,'Please, Luka. Answer me.'),
 'lBack':('af_sarah',.97,'I’m here. Told you I’d answer.'),
 'mCry':('bf_isabella',.99,'You scared me half to death.'),
 'lHome':('af_sarah',1.0,'I’m done taking orders. Let’s get out of here.'),
 'mHome':('bf_isabella',.96,'Together. Both of us.'),
}
if __name__ == '__main__':
 out.mkdir(exist_ok=True)
 k=Kokoro(str(model/'kokoro-v1.0.onnx'),str(model/'voices-v1.0.bin'))
 for key,(v,speed,text) in lines.items():
    boss=key in ('corpse','feed','husk')
    voice=k.get_voice_style('am_michael')*.67+k.get_voice_style(v)*.33 if boss else v
    x,rate=k.create(text,voice=voice,speed=speed*(1.09 if boss else 1),lang='en-gb' if v.startswith('b') else 'en-us')
    a=np.flatnonzero(abs(x)>0.005)
    x=x[max(0,a[0]-900):a[-1]+2200].astype(float)
    x/=max(.05,max(abs(x)))
    x=np.tanh(x*1.6)
    if boss:
        x=np.interp(np.arange(0,len(x)-1,.81),np.arange(len(x)),x)
        t=np.arange(len(x))/rate
        x=x*(.78+.22*np.cos(t*2*np.pi*32))+.22*np.roll(x,660)+.12*np.roll(x,1260)
    x=x/max(abs(x))*(.68 if key in ('mWait','lBack','mCry') else .86)
    x[:120]*=np.linspace(0,1,120)
    x[-650:]*=np.linspace(1,0,650)
    with wave.open(str(out/('rq-'+key+'.wav')),'wb') as w:
        w.setparams((1,2,rate,0,'NONE','NONE'))
        w.writeframes((x*32767).astype('<i2').tobytes())
    print(key,round(len(x)*60/rate))
