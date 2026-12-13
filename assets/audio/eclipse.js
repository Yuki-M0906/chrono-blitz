// v4.0.0 · ECLIPSE CITADEL / original score & sound design for the final boss (EISENWALD, internal key krauss)
// SoundEngine owns the clock, voice limits, gain sliders, reverb, ducking and
// stopBGM. 400–405 are playback tags only, never indexes into ARCADE_TRACKS.
const EclipseAudio = (() => {
  'use strict';
  const BASE = 400, TAU = 2 * Math.PI;
  const bank = new WeakMap();

  // Chord roots are in the rhythm guitar's octave. Each line is one bar of
  // [MIDI note, sixteenths, ...]. 0 is a rest. The opening E–B–E leap comes
  // back in the tyrant's half-time chant, then in major at the end.
  const roots = { Em:40, E:40, F:41, Fsm:42, G:43, Gsm:44, Am:45, A:45, B:35, C:36, Csm:37, D:38 };
  function passage(chords, ...lines) {
    return chords.split(' ').map((name,i) => {
      const line = lines[i], melody = [];
      for (let j=0, pos=0; j<line.length; j+=2) {
        if (line[j]) melody[pos] = [line[j],line[j+1]];
        pos += line[j+1];
      }
      return { root:roots[name], third:name.endsWith('m') ? 3 : 4, melody };
    });
  }
  const ascent = passage('Em C Am B Em G D B',
    [64,3,71,3,76,4,79,2,78,2,76,2], [72,6,71,2,67,4,0,2,64,2],
    [69,3,72,3,76,4,74,2,72,2,69,2], [71,6,0,2,66,2,69,2,71,2,75,2],
    [76,3,79,3,83,4,81,2,79,2,78,2], [79,6,74,2,71,4,67,4],
    [69,2,74,2,78,4,76,3,74,3,69,2], [71,5,0,1,75,4,71,2,66,2,63,2]);
  const skyline = passage('C D Em Em C D Am B',
    [76,7,79,1,83,6,81,2], [78,6,76,2,74,6,78,2],
    [79,4,78,2,76,4,71,2,67,4], [0,2,71,2,76,4,78,3,79,3,83,2],
    [84,6,83,2,79,4,76,4], [81,5,78,3,74,4,69,4],
    [72,3,76,3,81,4,79,2,76,2,72,2], [71,4,75,4,78,5,0,1,75,2]);
  const vigil = passage('Am Em C G Am C F B',
    [69,8,64,6,67,2], [71,10,67,2,66,2,64,2],
    [60,4,64,4,67,6,72,2], [71,8,0,4,62,2,67,2],
    [69,6,72,2,76,6,74,2], [72,4,71,4,67,4,64,4],
    [65,3,69,3,72,4,76,2,77,2,81,2], [78,8,75,6,0,2]);
  const machine = passage('Em F Em B C Am F B',
    [64,3,0,3,71,2,76,5,77,1,76,2], [72,3,69,3,65,4,0,2,72,2,77,2],
    [76,3,71,2,0,1,67,4,64,3,67,3], [63,6,0,2,59,2,63,2,66,2,71,2],
    [72,3,76,3,79,4,83,3,84,3], [81,6,76,2,72,4,69,4],
    [65,3,72,3,77,4,76,2,72,2,69,2], [71,3,75,3,78,4,0,2,83,2,78,2]);
  const tyrant = passage('Em C Am F Em D C B',
    [64,6,71,2,76,8], [79,6,76,2,72,8],
    [69,6,76,2,81,6,79,2], [77,6,72,2,69,6,65,2],
    [64,6,71,2,76,4,79,4], [78,6,74,2,69,6,66,2],
    [67,4,72,4,76,4,79,4], [78,6,75,2,71,6,0,2]);
  const eclipse = passage('Em F G B C Am F B',
    [83,4,79,3,76,3,71,2,76,2,79,2], [84,6,81,2,77,4,76,2,72,2],
    [79,4,78,2,74,4,71,2,74,2,79,2], [78,4,75,4,71,6,0,2],
    [76,3,79,3,84,4,83,2,79,2,76,2], [81,4,76,4,72,2,69,2,72,2,76,2],
    [77,3,81,3,84,4,81,2,77,2,72,2], [71,3,75,3,78,4,83,4,0,2]);
  const dawn = passage('E A Csm B E Gsm A B',
    [64,3,71,3,76,4,80,2,78,2,76,2], [81,6,80,2,76,6,73,2],
    [73,3,76,3,80,4,78,2,76,2,73,2], [71,8,0,2,71,2,75,2,78,2],
    [80,6,83,2,88,6,87,2], [83,6,80,2,75,6,71,2],
    [73,3,76,3,81,6,80,2,76,2], [78,6,75,2,71,4,0,4]);
  const home = passage('Csm Gsm A E Fsm A B B',
    [73,6,76,2,80,6,76,2], [75,6,71,2,68,8],
    [69,4,73,4,76,6,73,2], [71,8,0,4,68,2,71,2],
    [69,4,73,4,78,4,76,4], [81,6,80,2,76,6,73,2],
    [71,3,75,3,78,4,83,6], [0,2,71,2,75,2,78,2,83,4,0,4]);
  const crown = passage('E A B Csm A B E E',
    [76,3,83,3,88,6,83,4], [81,4,80,2,76,4,73,2,76,4],
    [78,4,83,4,87,6,83,2], [88,6,83,2,80,4,76,4],
    [81,6,76,2,73,4,69,4], [71,3,75,3,78,4,83,4,87,2],
    [88,10,83,2,80,2,78,2], [76,14,0,2]);

  // 8-bar movements. Different orchestration on every return of a theme.
  // Second movement. Sixteenth-note gallop, descending chromatic pedal
  // and a double-time answer to the final three notes of Iron Apotheosis.
  const blood=passage('Em F Em B Am F C B',
    [76,2,76,1,79,1,83,3,82,1,79,2,78,2,76,4],[77,3,81,1,84,4,83,2,81,2,77,4],
    [88,2,83,2,79,2,83,2,76,2,79,2,83,2,86,2],[87,5,83,3,78,4,75,4],
    [81,2,88,1,86,1,84,2,83,2,81,3,76,3,72,2],[77,2,81,2,84,2,89,2,88,4,84,4],
    [84,3,83,3,79,2,76,3,72,3,67,2],[71,2,75,2,78,2,81,2,83,2,87,2,90,2,87,2]);
  const thunder=passage('C B Em G F Am B B',
    [84,6,83,2,79,6,76,2],[83,6,81,2,78,4,75,4],[88,4,86,4,83,3,79,3,76,2],
    [79,3,83,3,86,2,91,4,90,4],[89,6,88,2,84,6,81,2],[88,8,81,4,84,4],
    [83,4,87,4,90,4,95,4],[95,3,90,3,87,2,83,2,78,2,75,4]);
  const hunger=passage('Em F B Em F Em C B',
    [64,1,64,1,76,2,75,2,71,2,70,2,71,2,76,4],[77,1,77,1,81,2,84,4,83,2,77,2,76,4],
    [75,3,71,1,78,2,81,2,83,2,81,2,78,2,75,2],[76,6,0,2,64,1,64,1,71,2,76,4],
    [77,2,81,2,89,2,88,2,84,2,83,2,81,2,77,2],[76,3,71,1,79,3,76,1,83,4,82,2,79,2],
    [84,4,83,1,84,1,83,2,79,4,76,4],[75,2,78,2,81,2,83,2,87,2,83,2,78,2,75,2]);
  const answer=passage('Csm A E B Csm A B E',
    [76,3,71,7,0,6],[76,3,71,5,69,6,0,2],[68,6,71,3,76,7],[75,6,0,2,71,4,0,4],
    [76,3,71,6,73,7],[76,3,71,5,69,4,73,4],[75,5,78,3,83,7,0,1],[80,4,76,9,0,3]);
  const scores = [
    { name:'Siege of the Sun', bpm:156, form:[ascent,skyline,ascent,vigil,skyline,ascent] },
    { name:'Iron Apotheosis', bpm:180, form:[machine,eclipse,tyrant,machine,tyrant,eclipse] },
    { name:'Daybreak Evermore', bpm:124, form:[dawn,home,crown] },
    { name:'Blood Meridian', bpm:196, form:[blood,thunder,tyrant,blood,machine,thunder] },
    { name:'Dead Pulse', bpm:212, form:[hunger,machine,hunger,thunder,blood,hunger] },
    { name:'Two Knocks', bpm:84, form:[answer,answer] }
  ];

  // Generate short source samples once per AudioContext. A separate PRNG
  // leaves the game's combat / instrument random sequences untouched.
  function pcm(ctx,seconds,seed,voice,sliced=false) {
    const rate=24000, buffer=ctx.createBuffer(1,Math.ceil(seconds*rate),rate);
    const out=buffer.getChannelData(0);
    let i=0;
    function render(count=out.length) {
      const end=Math.min(out.length,i+count);
      for (; i<end; i++) {
        seed ^= seed<<13; seed ^= seed>>>17; seed ^= seed<<5;
        out[i]=voice(i/rate,i/out.length,seed/2147483648,TAU/rate);
      }
      return i===out.length ? buffer : null;
    }
    return sliced ? render : render();
  }
  function timbres(ctx) {
    if (!bank.has(ctx)) bank.set(ctx,new Map());
    return bank.get(ctx);
  }
  function guitar(ctx,muted,side) {
    const cache=timbres(ctx), key=muted?'chug':'ring';
    if (!cache.has(key+side)) {
      // Double-tracked E2 / B2 / E3. Overdriven cabinet, shorter damping
      // and an audible pick transient on palm-muted sixteenths.
      let angle=0, low=0, cab=0, bass=0, mid=0;
      cache.set(key+side,pcm(ctx,muted ? .28 : 1.08,179327+side,(t,p,noise,dt) => {
        angle+=dt*(82.407+side*.24+4*Math.exp(-68*t));
        const strings=Math.sin(angle)+.67*Math.sin(1.498*angle+side*.37)
          +.51*Math.sin(2.006*angle)+.21*Math.sin(3.012*angle)+.25*Math.sin(6.02*angle)
          +.21*Math.sin(9.037*angle)+.13*Math.sin(12.031*angle);
        const amp=Math.tanh((strings+1.6*noise*Math.exp(-98*t))*5.8*Math.exp(-(muted?12:1.8)*t));
        low+=.55*(amp-low); cab+=.48*(low-cab);
        bass+=.29*(cab-bass); mid+=.12*(cab-mid);
        return (1.98*(cab-bass)+.59*(cab-mid))*Math.exp(-(muted?9:.83)*t)*(1-p*p);
      }));
    }
    return cache.get(key+side);
  }

  const riff = {
    march:[0,3,6,8,11,14], gallop:[0,2,3,6,8,10,11,14],
    drive:[0,2,4,6,8,10,12,14], piston:[0,1,3,6,8,9,11,14,15],
    half:[0,3,6,10,12], bridge:[0,6,8,14], finale:[0,6,8,11,14]
  };
  function playStep(s,phase,step,t) {
    const bar=step>>4, i=step&15, section=bar>>3, b=bar&7, unit=s.stepDur;
    const { root, third, melody }=scores[phase].form[section][b];
    const boss=phase===1||phase===3||phase===4, win=phase===2, end=win && bar>=22;
    const hush=(win ? section===1 : boss ? section===2 : section===3) && b<4;
    const half=boss && (section===2 || (section===4 && b<4));
    const peak=win ? section===2 : section===5 || section===1 || (!boss && section===4);
    const drums=(key,vol,pan=0,speed=1,len=null) => s.sample(key,t,vol,speed,pan,len);
    const hit=(name,n,d,vol,pan=0) => s.note(name,n,t,d*unit,vol,pan);
    if(phase===5){
      if(i===0){
        hit('lowStrings',root,15.7,.106,-.2);
        if(section)hit('strings',root+12+third,15,.092,.28);
      }
      if(i===0||i===8||section&&i===12)hit('harp',root+(i===0?12:i===8?19:24),6,.097,.26);
      if(melody[i]){
        const [pitch,len]=melody[i];
        hit('piano',pitch,len+.65,.18,b%2?.17:-.17);
        if(b===7)hit('chimes',pitch,7,.085,-.24);
      }
      return;
    }
    const fill=(b&3)===3 && i>=12 && !hush && !end;
    const answer=!win && (boss ? section===3 : section===2);
    const strums=hush ? riff.bridge : win ? riff.finale : half ? riff.half :
      answer ? riff.gallop : boss ? (peak && b%2 ? riff.drive : riff.piston) :
      peak ? riff.drive : b%2 ? riff.gallop : riff.march;

    // Interlocking pedal drum, tom rolls and snare accents.
    const kicks=half ? [0,3,6,11,12] : win ? [0,6,8,11] :
      boss ? (b%2 ? [0,2,3,6,8,10,11,14] : [0,1,3,6,8,9,11,14]) :
      (b%2 ? [0,2,3,6,8,11,14] : [0,3,6,8,10]);
    if (!end && !hush) {
      if (kicks.includes(i)) drums('kick',i%8===0 ? .69 : .53,0,boss?1.04:1,.25);
      if (half ? i===8 : i===4 || i===12) {
        drums('snare',.56,-.05,win?1.1:.96,.27);
        drums('orch:orchsnare',.23,.19,1,.29);
        if (!win) drums('clap',.2,-.28,.87,.15);
      } else if ((i===7 || i===15) && !fill && b%2) drums('snare',.14,-.2,1.13,.13);
      if (!(i%2) || (boss && peak && i%4===3))
        drums(i===14 || (i===6 && peak) ? 'openhat':'hat',i%4===0 ? .11 : i%2 ? .08 : .16,.32,1,.17);
      if (fill) drums('tom',.26+(i-12)*.052,.42-(i-12)*.26,1.31-(i-12)*.16,.26);
    }
    if (!i && (b%4===0 || bar===22 && win)) {
      drums('orch:grancassa',.28);
      drums(peak || win ? 'orch:piatti':'crash',hush ? .11 : .21,-.26);
    }
    if (b===7 && !i && !end) drums('orch:cymbal_swell',.21,-.16,1.05,unit*16);
    if ((!i || i===10 && boss && half) && !end) hit('timpani',root<36?root+12:root,6,.24,-.12);

    // On-beat power chords ring across the short intervening mutes.
    const index=strums.indexOf(i);
    if (index>=0 && !end) {
      const span=(strums[index+1]??16)-i;
      const accent=i===0 || i===6 || i===8 || i===14 && b%2 || peak && !(i%4);
      const passing=i===14 && (b===3 || b===7);
      const bass=root+(passing?7:!accent && i===10?12:0);
      if (!hush) hit('bass',bass,Math.min(span+.1,3.7),accent ? .45 : .34);
      if (!hush && !win) {
        const ring=accent && span>=2;
        for (const side of [-1,1]) {
          const pitch=root+(passing?7:0);
          s.sample(guitar(s.ctx,!ring,side),t+(side===1 ? .006 : 0),ring ? .39 : .36,
            2**((pitch-40)/12),side*.63,(ring?span+.44:Math.min(span,1.46))*unit);
        }
        if (i===0 || (boss && i===6)) hit('lowBrass',root,3,.16,.14);
      } else if (win) hit('acguitar',root+12,span+.6,.16,.33);
    }

    // Sustaining strings, choir and the answering short bow pattern.
    if (!i) {
      hit('lowStrings',root,16,hush ? .21 : .14,-.16);
      const voices=[root+12,root+19,root+24+third];
      for (let n=0; n<3; n++) {
        const pan=(n-1)*.48;
        hit('strings',voices[n],16,hush ? .145 : .11,pan);
        if (peak || half || win || boss)
          hit('choir',voices[n],15.6,boss || end ? .22 : .155,-pan);
      }
      if (half || win && peak) hit('organ',root+12,15,.13,-.23);
      if (win && (b%2===0 || end)) hit('chimes',root+24,12,.21,.2);
    }
    if (!(i%2) && !end && !fill) {
      const arp=[12,19,24,24+third,19,24,19,12+third][i/2];
      hit(hush || win?'harp':'spiccato',root+arp,hush || win?4.4:1.82,
        i%4 ? .135 : .17,-.39);
    }
    // Second stanza trades phrases between the brass and the lead. On the
    // last return an ascending string answer builds to the loop turnaround.
    if (answer && (i===3 || i===11))
      hit('lowBrass',root+(i===3?7:12),2.8,.22,-.26);
    if (!boss && section===4 && (i===6 || i===10 || i===14))
      hit('trumpet',root+(i===10?24+third:19),2.1,.17,.36);
    if (section===5 && b%2 && i%4===0)
      hit('strings',root+[24,24+third,31,36][i/4],5.4,.21,-.42);
    if (melody[i]) {
      const [n,len]=melody[i];
      const lead=hush ? (boss?'horn':'piano') : win || half || answer && b%2 ? 'trumpet' : 'lead';
      hit(lead,n,len+.24,lead==='lead' ? .295 : .27,.095);
      if (len>=3) hit('strings',n,len+.5,.15,-.23);
      if (!hush && (peak || boss || win))
        hit(half?'choir':win?'horn':'guitar',n-12,len+.2,peak ? .185 : .155,.31);
      if (len>=5 && !hush) hit('horn',n-12,len,.14,-.37);
    }
  }

  function start(s,phase=0) {
    const score=scores[phase];
    if (!s || !Number.isInteger(phase) || !score) return false;
    if (!s.ctx) s.init();
    if (!s.ctx || s.ctx.state==='closed') return false;
    if (s.currentTrack===BASE+phase && (s.timer || s.offline)) return true;
    s.stopBGM();
    const bus=s.musicBus=s.newMusicBus();
    s.currentTrack=BASE+phase;
    s.step=0;
    s.stepDur=15/score.bpm;
    s.nextStepTime=s.ctx.currentTime+.04;
    bus.gain.setValueAtTime(0,s.ctx.currentTime);
    bus.gain.linearRampToValueAtTime(1,s.nextStepTime+.06);
    const schedule=() => {
      if (s.musicBus!==bus || s.currentTrack!==BASE+phase) return;
      const now=s.ctx.currentTime;
      if (!s.offline && s.ctx.state!=='running') { s.nextStepTime=now+.04; return; }
      if (s.nextStepTime<now-.12) s.nextStepTime=now+.02;
      const horizon=s.offline ? s.ctx.length/s.ctx.sampleRate : now+.12;
      while (s.nextStepTime<horizon) {
        if (!s.muted && s.bgmVol>0) playStep(s,phase,s.step,s.nextStepTime);
        s.step=(s.step+1)%(score.form.length*128);
        s.nextStepTime+=s.stepDur;
      }
      // Prepare the two long calls during the approach. No second timer,
      // and no full voice synthesis at the moment a boss is hit or defeated.
      if (!s.offline && phase<2 && !s.muted && s.seVol>0) {
        const cache=timbres(s.ctx);
        if (!cache.has('roar')) renderVocal(s.ctx,'roar',1024);
        else if (!cache.has('death')) renderVocal(s.ctx,'death',1024);
      }
    };
    schedule();
    if (!s.offline) s.timer=setInterval(schedule,25);
    return true;
  }

  function stop(s) {
    if (s && s.currentTrack>=BASE && s.currentTrack<BASE+scores.length) s.stopBGM();
  }

  // A rough, split glottal pulse through two moving throat resonances, mixed
  // with a steel ring modulator. On defeat the voice tears, then coasts down
  // below its original register as the mechanism loses power.
  function vocal(ctx,death) {
    let angle=0, carrier=0, f1=0, prev1=0, f2=0, prev2=0, breath=0, prevPulse=0, dc=0;
    return pcm(ctx,death?2.44:1.81,death?34856:7283,(t,p,noise,dt) => {
      const open=Math.sin(Math.PI*Math.min(1,p*1.26));
      const pitch=death ? 79+101*Math.sin(Math.PI*Math.min(1,p*1.55))-51*p :
        58+60*open+19*Math.sin(TAU*p*2.15);
      angle+=dt*(pitch+3*Math.sin(36*t)+noise*5);
      carrier+=dt*(death?177-129*p:53+44*open);
      breath+=.21*(noise-breath);
      const throat=.55*Math.sin(angle*.50)+.45*Math.sin(angle);
      const pulse=Math.tanh(3*(throat+.17*noise))+.54*breath;
      const drive=pulse-prevPulse; // band-pass excitation keeps subsonics off the SE lowshelf
      const r1=.16*drive+1.952*Math.cos(dt*(350+315*open))*f1-.953*prev1;
      const r2=.21*drive+1.937*Math.cos(dt*(873+339*open))*f2-.938*prev2;
      prev1=f1; f1=r1; prev2=f2; f2=r2; prevPulse=pulse;
      const growl=.28*throat+.43*f1+.52*f2+.19*breath;
      const motor=Math.sin(carrier)+.45*Math.sin(4.16*carrier);
      const breakup=death && p>.4 ? .36+.64*Math.min(1,1.1+Math.sin(47*t+26*p*p)) : 1;
      const env=Math.min(1,t*9)*(1-p**3)*breakup;
      const sample=env*Math.tanh(1.26*growl*(1+.56*motor)+.17*motor);
      dc+=.009*(sample-dc);
      return sample-dc;
    },true);
  }
  function renderVocal(ctx,id,count) {
    const cache=timbres(ctx), key='prepare:'+id;
    if (!cache.has(key)) cache.set(key,vocal(ctx,id==='death'));
    const sample=cache.get(key)(count);
    if (sample) {
      cache.set(id,sample);
      cache.delete(key);
    }
  }
  function mechanism(ctx,id) {
    const seconds={ gate:1.24, core:.88, rush:.66, quake:.94, fist:.31 }[id];
    let rotor=0, air=0, rumble=0;
    return pcm(ctx,seconds,9577,(t,p,noise,dt) => {
      air+=.25*(noise-air); rumble+=.034*(noise-rumble);
      const jet=air-rumble;
      if (id==='gate') {
        const speed=Math.min(1,p*6,(1-p)*4);
        rotor+=dt*(38+speed*73);
        return speed*(.25*Math.sin(rotor)+.15*Math.sin(rotor*4.33)+
          .11*Math.sin(rotor*8.03)+jet*(.35+.94*Math.sin(rotor*.11)**8));
      }
      if (id==='core') {
        rotor+=dt*(109+1003*p*p);
        return Math.sin(Math.PI*p*.92)*(.29*Math.sin(rotor+.72*Math.sin(rotor*1.53))+
          .24*Math.sin(2.01*rotor)+.18*Math.sin(rotor*.5)+.48*jet*p);
      }
      if (id==='rush') {
        rotor+=dt*(218-149*p+5*Math.sin(76*t));
        return Math.sin(Math.PI*p)**2*Math.tanh(2.34*jet+.36*Math.sin(rotor)+
          .27*Math.sin(rotor*3.81)+1.26*rumble);
      }
      const power=id==='quake';
      rotor+=dt*(power?36+82*Math.exp(-21*t):66+265*Math.exp(-51*t));
      return Math.exp(-(power?2.68:4.7)*p)*Math.tanh(.83*Math.sin(rotor)+
        2.2*rumble+.57*jet+.28*Math.sin(rotor*3.39));
    });
  }

  // All layers use SoundEngine.sample(group='effect') and its normal SE
  // bus. No timers, output nodes, media downloads or voice ducking of our own.
  const gaps={ roar:.65, fist:.07, quake:.22, core:.13, rush:.14, phase:.5, death:1.8, gate:.24 };
  function fx(s,id) {
    if (!s || !Object.prototype.hasOwnProperty.call(gaps,id) || s.muted || s.seVol<=0) return false;
    if (!s.ctx) s.init();
    if (!s.ctx || !s.offline && s.ctx.state!=='running') return false;
    const now=s.ctx.currentTime, key='eclipse:'+id;
    if (s.cooldowns.has(key) && now-s.cooldowns.get(key)<gaps[id]) return false;
    s.cooldowns.set(key,now);
    const cache=timbres(s.ctx), sampleId=id==='phase'?'roar':id;
    if (!cache.has(sampleId)) {
      if (sampleId==='roar' || sampleId==='death') renderVocal(s.ctx,sampleId);
      else cache.set(sampleId,mechanism(s.ctx,sampleId));
    }
    const main=cache.get(sampleId), at=s.ctx.currentTime+.003;
    const play=(sample,vol,delay=0,pan=0,rate=1,len=null) =>
      s.sample(sample,at+delay,vol,rate,pan,len,s.seGain,'effect');
    switch (id) {
      case 'gate':
        play('catch',.52,0,-.25,.81); play(main,.48,.034);
        play('metal0',.37,.12,.33,.72); play('metal1',.44,1.08,-.31,.78);
        play('heavy2',.49,1.16,0,.81);
        break;
      case 'roar':
        play('reverse',.3,0,-.18,.99); play(main,.65,.045);
        play('metal2',.29,.09,.33,.55); play('heavy0',.36,.22,0,.67);
        break;
      case 'fist':
        play('metal1',.51,0,.15,.92); play(main,.46,.007);
        play('heavy2',.46,.015,0,.88); play('catch',.28,.137,-.22,.87);
        break;
      case 'quake':
        play('impactCrush',.5); play(main,.5,.025);
        play('metal2',.39,.049,-.38,.63); play('heavy0',.43,.15,.16,.68);
        play('metal0',.31,.247,.47,.77); play('landing',.32,.38,-.15,.75);
        break;
      case 'core':
        play(main,.56); play('reverse',.27,0,.2,1.11);
        play('energy',.41,.37,-.19,1.25); play('fireLaunch',.39,.74,.12,.94);
        break;
      case 'rush': {
        const entry=play(main,.58);
        if (entry) {
          entry.panner.pan.setValueAtTime(.54,at);
          entry.panner.pan.linearRampToValueAtTime(-.54,at+.58);
        }
        play('catch',.38,0,.42,.83); play('swingHeavy',.49,.15,-.21,.78);
        break;
      }
      case 'phase':
        play('metal2',.48,0,-.18,.72); play(main,.57,.055,.12,1.18);
        play('energy',.31,.1,-.34,.83); play('energy',.34,.33,.34,1.24);
        play('heavy1',.4,.64,0,.62);
        break;
      case 'death':
        play('impactCrush',.48); play(main,.7,.018);
        play('metal2',.41,.17,-.3,.72); play('yard-frame',.37,.68,.4,.76);
        play('metal1',.36,1.14,-.42,.55); play('fireHit',.44,1.63,.18,.67);
        play('heavy0',.55,1.83,0,.61); play('yard-panel',.41,2.02,-.15,.83);
        break;
    }
    return true;
  }
  return { start, stop, fx };
})();
if (typeof window !== 'undefined') window.EclipseAudio=EclipseAudio;
